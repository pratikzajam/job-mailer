import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RecruitersService } from './recruiters.service';
import { CreateRecruiterDto } from './dto/create-recruiter.dto';
import { UpdateRecruiterDto } from './dto/update-recruiter.dto';
import { QueryRecruiterDto } from './dto/query-recruiter.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('recruiters')
@UseGuards(JwtAuthGuard)
export class RecruitersController {
  constructor(private readonly recruitersService: RecruitersService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query() query: QueryRecruiterDto) {
    return this.recruitersService.findAll(user.id, query);
  }

  @Post()
  create(@CurrentUser() user: any, @Body() createRecruiterDto: CreateRecruiterDto) {
    return this.recruitersService.create(user.id, createRecruiterDto);
  }

  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.recruitersService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() updateRecruiterDto: UpdateRecruiterDto,
  ) {
    return this.recruitersService.update(id, user.id, updateRecruiterDto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.recruitersService.remove(id, user.id);
  }

  @Post('import-csv')
  @UseInterceptors(FileInterceptor('file'))
  importCsv(@CurrentUser() user: any, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.recruitersService.importCsv(user.id, file.buffer);
  }
}
