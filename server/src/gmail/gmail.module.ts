import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { GmailService } from './gmail.service';

@Module({
  imports: [UsersModule],
  providers: [GmailService],
  exports: [GmailService],
})
export class GmailModule {}
