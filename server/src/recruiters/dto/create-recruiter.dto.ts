import { IsString, IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRecruiterDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  company: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  position: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
