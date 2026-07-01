import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SentEmail } from './entities/sent-email.entity';
import { EmailsService } from './emails.service';
import { EmailsController } from './emails.controller';
import { RecruitersModule } from '../recruiters/recruiters.module';
import { TemplatesModule } from '../templates/templates.module';
import { ResumesModule } from '../resumes/resumes.module';
import { GmailModule } from '../gmail/gmail.module';
import { SettingsModule } from '../settings/settings.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SentEmail]),
    RecruitersModule,
    TemplatesModule,
    ResumesModule,
    GmailModule,
    SettingsModule,
    UsersModule,
  ],
  controllers: [EmailsController],
  providers: [EmailsService],
  exports: [EmailsService],
})
export class EmailsModule {}
