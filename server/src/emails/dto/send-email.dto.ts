import { IsArray, IsUUID, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';

export class SendEmailDto {
  @IsArray()
  @IsUUID('4', { each: true })
  recruiterIds: string[];

  @IsOptional()
  @IsUUID('4')
  templateId?: string;

  @IsOptional()
  @IsUUID('4')
  resumeId?: string;

  @IsOptional()
  @IsString()
  customSubject?: string;

  @IsOptional()
  @IsString()
  customBody?: string;

  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(60)
  delay?: number;
}
