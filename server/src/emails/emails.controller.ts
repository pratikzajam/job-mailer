import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EmailsService } from './emails.service';
import { SendEmailDto } from './dto/send-email.dto';
import { PreviewEmailDto } from './dto/preview-email.dto';
import { QueryHistoryDto } from './dto/query-history.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('emails')
@UseGuards(JwtAuthGuard)
export class EmailsController {
  constructor(private readonly emailsService: EmailsService) {}

  @Post('preview')
  preview(@CurrentUser() user: any, @Body() previewEmailDto: PreviewEmailDto) {
    return this.emailsService.preview(user.id, previewEmailDto);
  }

  @Post('send')
  send(@CurrentUser() user: any, @Body() sendEmailDto: SendEmailDto) {
    return this.emailsService.sendEmails(user.id, user, sendEmailDto);
  }

  @Get('history')
  getHistory(@CurrentUser() user: any, @Query() query: QueryHistoryDto) {
    return this.emailsService.getHistory(user.id, query);
  }

  @Get('history/:id')
  getOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.emailsService.getOne(id, user.id);
  }

  @Post('retry/:id')
  retry(@CurrentUser() user: any, @Param('id') id: string) {
    return this.emailsService.retry(id, user.id, user);
  }
}
