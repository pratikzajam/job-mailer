import { IsArray, IsUUID, IsOptional, IsString } from 'class-validator';

export class PreviewEmailDto {
  @IsArray()
  @IsUUID('4', { each: true })
  recruiterIds: string[];

  @IsUUID('4')
  templateId: string;

  @IsOptional()
  @IsString()
  customSubject?: string;
}
