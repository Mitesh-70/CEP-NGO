import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;

  @IsEnum(['NGO_REP', 'COLLEGE_REP'], {
    message: 'role must be NGO_REP or COLLEGE_REP',
  })
  role: 'NGO_REP' | 'COLLEGE_REP';

  // ── NGO fields (required when role = NGO_REP) ──────────────────────────
  @IsOptional()
  @IsString()
  ngoName?: string;

  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  domainCategory?: string;

  // ── College fields (required when role = COLLEGE_REP) ──────────────────
  @IsOptional()
  @IsString()
  collegeName?: string;

  @IsOptional()
  @IsString()
  affiliatedUniversity?: string;
}
