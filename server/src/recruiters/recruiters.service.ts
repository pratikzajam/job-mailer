import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { parse } from 'csv-parse/sync';
import { Recruiter } from './entities/recruiter.entity';
import { CreateRecruiterDto } from './dto/create-recruiter.dto';
import { UpdateRecruiterDto } from './dto/update-recruiter.dto';
import { QueryRecruiterDto } from './dto/query-recruiter.dto';

@Injectable()
export class RecruitersService {
  constructor(
    @InjectRepository(Recruiter)
    private readonly recruitersRepository: Repository<Recruiter>,
  ) {}

  async findAll(userId: string, query: QueryRecruiterDto) {
    const { search, company, position, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.recruitersRepository.createQueryBuilder('recruiter');
    queryBuilder.where('recruiter.userId = :userId', { userId });

    if (search) {
      queryBuilder.andWhere(
        '(recruiter.name ILIKE :search OR recruiter.email ILIKE :search OR recruiter.company ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (company) {
      queryBuilder.andWhere('recruiter.company ILIKE :company', { company: `%${company}%` });
    }

    if (position) {
      queryBuilder.andWhere('recruiter.position ILIKE :position', { position: `%${position}%` });
    }

    queryBuilder.orderBy('recruiter.createdAt', 'DESC');
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit) || 1,
    };
  }

  async findOne(id: string, userId: string): Promise<Recruiter> {
    const recruiter = await this.recruitersRepository.findOne({ where: { id, userId } });
    if (!recruiter) {
      throw new NotFoundException(`Recruiter with ID ${id} not found`);
    }
    return recruiter;
  }

  async create(userId: string, dto: CreateRecruiterDto): Promise<Recruiter> {
    const recruiter = this.recruitersRepository.create({
      ...dto,
      userId,
    });
    return this.recruitersRepository.save(recruiter);
  }

  async update(id: string, userId: string, dto: UpdateRecruiterDto): Promise<Recruiter> {
    const recruiter = await this.findOne(id, userId);
    const updated = this.recruitersRepository.merge(recruiter, dto);
    return this.recruitersRepository.save(updated);
  }

  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    const recruiter = await this.findOne(id, userId);
    await this.recruitersRepository.remove(recruiter);
    return { success: true };
  }

  async importCsv(userId: string, fileBuffer: Buffer) {
    const records = parse(fileBuffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (let i = 0; i < records.length; i++) {
      const record: any = records[i];
      const name = record.Name || record.name;
      const company = record.Company || record.company;
      const email = record.Email || record.email;
      const position = record.Position || record.position;

      if (!name || !company || !email || !position) {
        skipped++;
        errors.push(`Row ${i + 1}: Missing required fields (Name, Company, Email, Position)`);
        continue;
      }

      // Basic email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        skipped++;
        errors.push(`Row ${i + 1}: Invalid email address (${email})`);
        continue;
      }

      try {
        const recruiter = this.recruitersRepository.create({
          userId,
          name,
          company,
          email,
          position,
        });
        await this.recruitersRepository.save(recruiter);
        imported++;
      } catch (err: any) {
        skipped++;
        errors.push(`Row ${i + 1}: Failed to save (${err.message})`);
      }
    }

    return { imported, skipped, errors };
  }
}
