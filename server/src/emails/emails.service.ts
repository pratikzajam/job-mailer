import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import { SentEmail } from './entities/sent-email.entity';
import { SendEmailDto } from './dto/send-email.dto';
import { PreviewEmailDto } from './dto/preview-email.dto';
import { QueryHistoryDto } from './dto/query-history.dto';
import { RecruitersService } from '../recruiters/recruiters.service';
import { TemplatesService } from '../templates/templates.service';
import { ResumesService } from '../resumes/resumes.service';
import { GmailService } from '../gmail/gmail.service';
import { SettingsService } from '../settings/settings.service';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class EmailsService {
  private readonly logger = new Logger(EmailsService.name);

  constructor(
    @InjectRepository(SentEmail)
    private readonly sentEmailsRepository: Repository<SentEmail>,
    private readonly recruitersService: RecruitersService,
    private readonly templatesService: TemplatesService,
    private readonly resumesService: ResumesService,
    private readonly gmailService: GmailService,
    private readonly settingsService: SettingsService,
    private readonly usersService: UsersService,
  ) {}

  private replacePlaceholders(
    text: string,
    recruiter: { name: string; company: string; position: string },
  ): string {
    return text
      .replace(/\{\{name\}\}/gi, recruiter.name || '')
      .replace(/\{\{company\}\}/gi, recruiter.company || '')
      .replace(/\{\{position\}\}/gi, recruiter.position || '');
  }

  async preview(userId: string, dto: PreviewEmailDto) {
    const template = await this.templatesService.findOne(dto.templateId, userId);
    const previews: Array<{
      recruiterId: string;
      recipientName: string;
      recipientEmail: string;
      company: string;
      subject: string;
      body: string;
    }> = [];

    for (const recruiterId of dto.recruiterIds) {
      try {
        const recruiter = await this.recruitersService.findOne(recruiterId, userId);
        const subject = this.replacePlaceholders(dto.customSubject || template.subject, recruiter);
        const body = this.replacePlaceholders(template.body, recruiter);

        previews.push({
          recruiterId: recruiter.id,
          recipientName: recruiter.name,
          recipientEmail: recruiter.email,
          company: recruiter.company,
          subject,
          body,
        });
      } catch (err) {
        this.logger.warn(`Skipping recruiter ${recruiterId} for preview: not found`);
      }
    }

    return previews;
  }

  async sendEmails(userId: string, user: User, dto: SendEmailDto) {
    const fullUser = await this.usersService.findById(userId);
    if (!fullUser) {
      throw new NotFoundException('User account not found.');
    }

    if (!dto.templateId && (!dto.customSubject || !dto.customBody)) {
      throw new BadRequestException('Either templateId OR both customSubject and customBody must be provided.');
    }

    const settings = await this.settingsService.getSettings(userId);
    const delaySeconds = dto.delay || settings.emailDelay || 7;

    let baseSubject = dto.customSubject || '';
    let baseBody = dto.customBody || '';

    if (dto.templateId) {
      const template = await this.templatesService.findOne(dto.templateId, userId);
      if (!baseSubject) baseSubject = template.subject;
      if (!baseBody) baseBody = template.body;
    }

    let attachmentPath: string | undefined = undefined;
    if (dto.resumeId) {
      const { filePath } = await this.resumesService.getFilePath(dto.resumeId, userId);
      if (fs.existsSync(filePath)) {
        attachmentPath = filePath;
      } else {
        this.logger.warn(`Resume file not found on disk: ${filePath}`);
      }
    }

    let sent = 0;
    let failed = 0;
    const results: Array<{
      recruiterId: string;
      status: 'sent' | 'failed';
      error?: string;
    }> = [];

    for (let i = 0; i < dto.recruiterIds.length; i++) {
      const recruiterId = dto.recruiterIds[i];
      let recruiter;

      try {
        recruiter = await this.recruitersService.findOne(recruiterId, userId);
      } catch {
        results.push({ recruiterId, status: 'failed', error: 'Recruiter not found' });
        failed++;
        continue;
      }

      const subject = this.replacePlaceholders(baseSubject, recruiter);
      const body = this.replacePlaceholders(baseBody, recruiter);

      const sentEmailRecord = this.sentEmailsRepository.create({
        userId,
        recruiterId: recruiter.id,
        templateId: dto.templateId || undefined,
        resumeId: dto.resumeId || undefined,
        recipientEmail: recruiter.email,
        recipientName: recruiter.name,
        company: recruiter.company,
        subject,
        body,
        status: 'pending' as any,
      });

      const savedRecord = await this.sentEmailsRepository.save(sentEmailRecord);

      try {
        const { messageId } = await this.gmailService.sendEmail(
          fullUser,
          recruiter.email,
          subject,
          body,
          attachmentPath,
          settings.senderName || undefined,
        );

        savedRecord.status = 'sent' as any;
        savedRecord.sentAt = new Date();
        savedRecord.gmailMessageId = messageId;
        await this.sentEmailsRepository.save(savedRecord);

        sent++;
        results.push({ recruiterId, status: 'sent' });
      } catch (err: any) {
        savedRecord.status = 'failed' as any;
        savedRecord.errorMessage = err.message || 'Unknown Gmail API error';
        await this.sentEmailsRepository.save(savedRecord);

        failed++;
        results.push({ recruiterId, status: 'failed', error: err.message });
      }

      // Delay before sending the next email (if not the last one)
      if (i < dto.recruiterIds.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, delaySeconds * 1000));
      }
    }

    return {
      total: dto.recruiterIds.length,
      sent,
      failed,
      results,
    };
  }

  async getHistory(userId: string, query: QueryHistoryDto) {
    const { search, status, page = 1, limit = 10, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.sentEmailsRepository.createQueryBuilder('email');
    queryBuilder.leftJoinAndSelect('email.recruiter', 'recruiter');
    queryBuilder.where('email.userId = :userId', { userId });

    if (search) {
      queryBuilder.andWhere(
        '(email.recipientName ILIKE :search OR email.recipientEmail ILIKE :search OR email.company ILIKE :search OR email.subject ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      queryBuilder.andWhere('email.status = :status', { status });
    }

    if (startDate) {
      queryBuilder.andWhere('email.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('email.createdAt <= :endDate', { endDate });
    }

    queryBuilder.orderBy('email.createdAt', 'DESC');
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit) || 1,
    };
  }

  async getOne(id: string, userId: string): Promise<SentEmail> {
    const email = await this.sentEmailsRepository.findOne({
      where: { id, userId },
      relations: { recruiter: true } as any,
    });
    if (!email) {
      throw new NotFoundException(`Sent email record with ID ${id} not found`);
    }
    return email;
  }

  async retry(id: string, userId: string, user: User) {
    const fullUser = await this.usersService.findById(userId);
    if (!fullUser) {
      throw new NotFoundException('User account not found.');
    }

    const emailRecord = await this.getOne(id, userId);
    if (emailRecord.status === 'sent') {
      throw new BadRequestException('This email was already sent successfully.');
    }

    const settings = await this.settingsService.getSettings(userId);

    let attachmentPath: string | undefined = undefined;
    if (emailRecord.resumeId) {
      try {
        const { filePath } = await this.resumesService.getFilePath(emailRecord.resumeId, userId);
        if (fs.existsSync(filePath)) {
          attachmentPath = filePath;
        }
      } catch {
        // Resume might have been deleted, send without attachment
      }
    }

    emailRecord.status = 'pending' as any;
    emailRecord.errorMessage = null as any;
    await this.sentEmailsRepository.save(emailRecord);

    try {
      const { messageId } = await this.gmailService.sendEmail(
        fullUser,
        emailRecord.recipientEmail,
        emailRecord.subject,
        emailRecord.body,
        attachmentPath,
        settings.senderName || undefined,
      );

      emailRecord.status = 'sent' as any;
      emailRecord.sentAt = new Date();
      emailRecord.gmailMessageId = messageId;
      await this.sentEmailsRepository.save(emailRecord);

      return { success: true, status: 'sent', messageId };
    } catch (err: any) {
      emailRecord.status = 'failed' as any;
      emailRecord.errorMessage = err.message || 'Retry failed';
      await this.sentEmailsRepository.save(emailRecord);

      return { success: false, status: 'failed', error: err.message };
    }
  }
}
