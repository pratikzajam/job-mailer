import { IsOptional, IsUUID, IsInt, Min, Max, IsString } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsUUID('4')
  defaultTemplateId?: string | null;

  @IsOptional()
  @IsUUID('4')
  defaultResumeId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(60)
  emailDelay?: number;

  @IsOptional()
  @IsString()
  senderName?: string | null;
}
