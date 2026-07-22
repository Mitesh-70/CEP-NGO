import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
  IsArray,
  Min,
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

  // ── NGO Step 1 — Organisation Information ──────────────────────────────
  @IsOptional()
  @IsString()
  ngoName?: string;

  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  domainCategory?: string;

  @IsOptional()
  @IsString()
  estYear?: string;

  @IsOptional()
  @IsString()
  orgType?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  areasOfWork?: string[];

  @IsOptional()
  @IsString()
  otherAreaOfWork?: string;

  @IsOptional()
  @IsEmail()
  officialEmail?: string;

  @IsOptional()
  @IsString()
  panNumber?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  socialLinks?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  // ── NGO/College Step 2 — Representative Information ────────────────────
  @IsOptional()
  @IsString()
  repName?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  @IsOptional()
  @IsEmail()
  repEmail?: string;

  @IsOptional()
  @IsString()
  mobileNumber?: string;

  @IsOptional()
  @IsString()
  officeAddress?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  pinCode?: string;

  // ── NGO Step 3 — Collaboration Preferences ─────────────────────────────
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  communicationPreferences?: string[];

  @IsOptional()
  @IsString()
  simultaneousCollab?: string;

  // ── NGO Step 4 — Consents ──────────────────────────────────────────────
  @IsOptional()
  @IsBoolean()
  consentTruth?: boolean;

  @IsOptional()
  @IsBoolean()
  consentDisplay?: boolean;

  @IsOptional()
  @IsBoolean()
  consentContact?: boolean;

  @IsOptional()
  @IsBoolean()
  consentPrivacy?: boolean;

  // ── College Step 1 — Institution Information ───────────────────────────
  @IsOptional()
  @IsString()
  collegeName?: string;

  @IsOptional()
  @IsString()
  institutionType?: string;

  @IsOptional()
  @IsString()
  affiliatedUniversity?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @IsOptional()
  @IsString()
  otherDepartment?: string;

  @IsOptional()
  @IsString()
  naacGrade?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  nirfRanking?: number;

  // ── College Step 3 — Additional Preferences ────────────────────────────
  @IsOptional()
  @IsString()
  interdisciplinaryCollab?: string;

  // ── Legacy / backward-compat ───────────────────────────────────────────
  @IsOptional()
  extraFields?: Record<string, any>;
}
