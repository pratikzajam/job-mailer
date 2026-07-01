import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SentEmail } from '../emails/entities/sent-email.entity';
import { Recruiter } from '../recruiters/entities/recruiter.entity';
import { Template } from '../templates/entities/template.entity';
import { Resume } from '../resumes/entities/resume.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SentEmail, Recruiter, Template, Resume])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
