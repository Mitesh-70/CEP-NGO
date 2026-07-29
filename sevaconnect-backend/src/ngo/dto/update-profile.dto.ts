import { IsOptional, IsString, IsArray } from 'class-validator';

export class UpdateNgoProfileDto {
  @IsString()
  name: string;

  @IsString()
  registrationNumber: string;

  @IsString()
  domainCategory: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  estYear?: string;

  @IsOptional()
  @IsString()
  ngoType?: string;

  @IsOptional()
  @IsString()
  about1?: string;

  @IsOptional()
  @IsString()
  about2?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  pan?: string;

  @IsOptional()
  @IsString()
  reg12A?: string;

  @IsOptional()
  @IsString()
  reg80G?: string;

  @IsOptional()
  @IsString()
  fcra?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  focusAreas?: string[];

  @IsOptional()
  @IsString()
  beneficiaries?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsString()
  vision?: string;

  @IsOptional()
  @IsString()
  mission?: string;

  @IsOptional()
  @IsString()
  facebook?: string;

  @IsOptional()
  @IsString()
  instagram?: string;

  @IsOptional()
  @IsString()
  linkedin?: string;

  @IsOptional()
  @IsString()
  twitter?: string;

  @IsOptional()
  @IsString()
  youtube?: string;
}
