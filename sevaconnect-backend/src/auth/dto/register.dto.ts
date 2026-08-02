import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
  IsArray,
  Matches,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

const SanitizeString = () =>
  Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.trim().replace(/\s+/g, ' ');
    }
    return value;
  });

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
  @SanitizeString()
  @Matches(/^[A-Za-z0-9]+$/, { message: 'Registration number must contain only alphabets and numbers.' })
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  domainCategory?: string;

  @IsOptional()
  @IsString()
  @SanitizeString()
  @Matches(/^(18|19|20)\d{2}$/, { message: 'Year must be a valid 4-digit number between 1800 and 2099.' })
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
  @SanitizeString()
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, { message: 'Invalid PAN format.' })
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
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Representative Name must contain only alphabets and spaces.' })
  repName?: string;

  @IsOptional()
  @IsString()
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Designation must contain only alphabets and spaces.' })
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
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'City must contain only alphabets and spaces.' })
  city?: string;

  @IsOptional()
  @IsString()
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'State must contain only alphabets and spaces.' })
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
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'College name must contain only alphabets and spaces.' })
  collegeName?: string;

  @IsOptional()
  @IsString()
  institutionType?: string;

  @IsOptional()
  @IsString()
  @SanitizeString()
  @Matches(/^[A-Za-z\s]+$/, { message: 'Affiliated University must contain only alphabets and spaces.' })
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
