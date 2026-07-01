import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SentEmail } from '../emails/entities/sent-email.entity';
import { Recruiter } from '../recruiters/entities/recruiter.entity';
import { Template } from '../templates/entities/template.entity';
import { Resume } from '../resumes/entities/resume.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(SentEmail)
    private readonly sentEmailsRepository: Repository<SentEmail>,
    @InjectRepository(Recruiter)
    private readonly recruitersRepository: Repository<Recruiter>,
    @InjectRepository(Template)
    private readonly templatesRepository: Repository<Template>,
    @InjectRepository(Resume)
    private readonly resumesRepository: Repository<Resume>,
  ) {}

  async getStats(userId: string) {
    const [totalSent, totalFailed, totalPending, totalRecruiters, totalTemplates, totalResumes, recentEmails] =
      await Promise.all([
        this.sentEmailsRepository.count({ where: { userId, status: 'sent' as any } }),
        this.sentEmailsRepository.count({ where: { userId, status: 'failed' as any } }),
        this.sentEmailsRepository.count({ where: { userId, status: 'pending' as any } }),
        this.recruitersRepository.count({ where: { userId } }),
        this.templatesRepository.count({ where: { userId } }),
        this.resumesRepository.count({ where: { userId } }),
        this.sentEmailsRepository.find({
          where: { userId },
          relations: { recruiter: true } as any,
          order: { createdAt: 'DESC' },
          take: 10,
        }),
      ]);

    return {
      totalSent,
      totalFailed,
      totalPending,
      totalRecruiters,
      totalTemplates,
      totalResumes,
      recentEmails,
    };
  }
}
