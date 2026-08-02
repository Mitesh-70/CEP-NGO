import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import ms, { StringValue } from 'ms';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/forgot-password.dto';
import { EncryptionService } from './encryption.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private encryptionService: EncryptionService,
    private emailService: EmailService,
  ) {}

  // ── Validate credentials ──────────────────────────────────────────────
  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await argon2.verify(user.passwordHash, password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.status !== 'ACTIVE' && user.role !== 'ADMIN') {
      throw new UnauthorizedException(
        'Account is pending verification. Please contact support.',
      );
    }
    return user;
  }

  // ── Issue JWT tokens ──────────────────────────────────────────────────
  async issueTokens(userId: string, role: string) {
    const payload = { sub: userId, role };

    const accessExpiry = (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as StringValue;
    const refreshExpiry = (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as StringValue;

    return {
      accessToken: await this.jwt.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: ms(accessExpiry),
      }),
      refreshToken: await this.jwt.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: ms(refreshExpiry),
      }),
      accessMaxAge: ms(accessExpiry),
      refreshMaxAge: ms(refreshExpiry),
    };
  }

  // ── Register ──────────────────────────────────────────────────────────
  async register(dto: RegisterDto) {
    // Check for duplicate email across all tables
    const [existingUser, existingNgoPending, existingCollegePending] =
      await Promise.all([
        this.prisma.user.findUnique({ where: { email: dto.email } }),
        this.prisma.pendingNgoRegistration.findUnique({ where: { submittedEmail: dto.email } }),
        this.prisma.pendingCollegeRegistration.findUnique({ where: { submittedEmail: dto.email } }),
      ]);

    if (existingUser || existingNgoPending || existingCollegePending) {
      throw new ConflictException('An account with this email already exists or is pending review');
    }

    const passwordHash = await argon2.hash(dto.password);
    const encryptedTempPassword = this.encryptionService.encryptPassword(dto.password);

    let pendingId: string;

    if (dto.role === 'NGO_REP') {
      const pending = await this.prisma.pendingNgoRegistration.create({
        data: {
          submittedEmail: dto.email,
          passwordHash,
          encryptedTempPassword,

          // Step 1 — Organisation Information
          ngoName: dto.ngoName?.trim() || '',
          registrationNumber: dto.registrationNumber?.trim() || '',
          estYear: dto.estYear?.trim() || '',
          orgType: dto.orgType?.trim() || '',
          areasOfWork: dto.areasOfWork ?? [],
          otherAreaOfWork: dto.otherAreaOfWork?.trim() || null,
          officialEmail: dto.officialEmail?.trim() || dto.email,
          panNumber: dto.panNumber?.trim() || null,
          website: dto.website?.trim() || null,
          socialLinks: dto.socialLinks?.trim() || null,
          logoUrl: dto.logoUrl?.trim() || null,

          // Step 2 — Representative Information
          repName: dto.repName?.trim() || '',
          designation: dto.designation?.trim() || '',
          repEmail: dto.repEmail?.trim() || dto.email,
          mobileNumber: dto.mobileNumber?.trim() || '',
          officeAddress: dto.officeAddress?.trim() || '',
          city: dto.city?.trim() || '',
          state: dto.state?.trim() || '',
          pinCode: dto.pinCode?.trim() || '',

          // Step 3 — Collaboration Preferences
          communicationPreferences: dto.communicationPreferences ?? [],
          simultaneousCollab: dto.simultaneousCollab?.trim() || '',

          // Step 4 — Consents
          consentTruth: dto.consentTruth ?? false,
          consentDisplay: dto.consentDisplay ?? false,
          consentContact: dto.consentContact ?? false,
          consentPrivacy: dto.consentPrivacy ?? false,
        },
      });
      pendingId = pending.id;

      await this.prisma.adminNotification.create({
        data: {
          type: 'NGO_REGISTRATION_PENDING',
          title: 'New NGO Registration Awaiting Review',
          message: `${dto.ngoName ?? dto.email} has submitted a registration application.`,
          entityType: 'PendingNgoRegistration',
          entityId: pendingId,
        },
      });
    } else {
      const pending = await this.prisma.pendingCollegeRegistration.create({
        data: {
          submittedEmail: dto.email,
          passwordHash,
          encryptedTempPassword,

          // Step 1 — Institution Information
          collegeName: dto.collegeName?.trim() || '',
          institutionType: dto.institutionType?.trim() || '',
          affiliatedUniversity: dto.affiliatedUniversity?.trim() || '',
          estYear: dto.estYear?.trim() || '',
          departments: dto.departments ?? [],
          otherDepartment: dto.otherDepartment?.trim() || null,
          naacGrade: dto.naacGrade?.trim() || null,
          nirfRanking: dto.nirfRanking ?? null,
          website: dto.website?.trim() || '',
          logoUrl: dto.logoUrl?.trim() || null,

          // Step 2 — Representative Information
          repName: dto.repName?.trim() || '',
          designation: dto.designation?.trim() || '',
          repEmail: dto.repEmail?.trim() || dto.email,
          mobileNumber: dto.mobileNumber?.trim() || '',
          officeAddress: dto.officeAddress?.trim() || '',
          city: dto.city?.trim() || '',
          state: dto.state?.trim() || '',
          pinCode: dto.pinCode?.trim() || '',

          // Step 3 — Collaboration Preferences
          communicationPreferences: dto.communicationPreferences ?? [],
          simultaneousCollab: dto.simultaneousCollab?.trim() || '',
          interdisciplinaryCollab: dto.interdisciplinaryCollab?.trim() || '',

          // Step 4 — Consents
          consentTruth: dto.consentTruth ?? false,
          consentDisplay: dto.consentDisplay ?? false,
          consentContact: dto.consentContact ?? false,
          consentPrivacy: dto.consentPrivacy ?? false,
        },
      });
      pendingId = pending.id;

      await this.prisma.adminNotification.create({
        data: {
          type: 'COLLEGE_REGISTRATION_PENDING',
          title: 'New College Registration Awaiting Review',
          message: `${dto.collegeName ?? dto.email} has submitted a registration application.`,
          entityType: 'PendingCollegeRegistration',
          entityId: pendingId,
        },
      });
    }

    console.log(`[AuthService] Registration submitted — type=${dto.role}, pendingId=${pendingId}`);

    return {
      success: true,
      message:
        'Registration submitted successfully. Your application is now under admin review. You will be notified via email once approved.',
    };
  }

  // ── Get current user profile ──────────────────────────────────────────
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ngo: true, college: true },
    });
    if (!user) throw new UnauthorizedException('Session expired');

    const ngoLogo = (user.ngo?.extraFields as Record<string, any>)?.logoUrl;
    const collegeLogo = (user.college?.extraFields as Record<string, any>)?.logoUrl;

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      name: user.ngo?.name ?? user.college?.name ?? user.email,
      ngoId: user.ngo?.id ?? null,
      collegeId: user.college?.id ?? null,
      profileImage: user.profileImage || ngoLogo || collegeLogo || null,
      mustChangePassword: user.mustChangePassword,
    };
  }

  // ── Refresh access token from refresh-token cookie ────────────────────
  async refreshAccessToken(refreshToken: string) {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; role: string }>(
        refreshToken,
        { secret: process.env.JWT_REFRESH_SECRET },
      );

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });
      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException();
      }

      const accessExpiry = (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as StringValue;
      const accessMaxAge = ms(accessExpiry);

      const accessToken = await this.jwt.signAsync(
        { sub: user.id, role: user.role },
        { secret: process.env.JWT_ACCESS_SECRET, expiresIn: accessMaxAge },
      );

      return { accessToken, accessMaxAge };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async updateProfileImage(userId: string, profileImageUrl: string) {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { profileImage: profileImageUrl },
      select: { id: true, role: true, profileImage: true },
    });

    if (updatedUser.role === 'NGO_REP') {
      const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
      if (ngo) {
        const extra = (ngo.extraFields as Record<string, any>) || {};
        await this.prisma.ngo.update({
          where: { id: ngo.id },
          data: {
            extraFields: {
              ...extra,
              logoUrl: profileImageUrl,
            },
          },
        });
      }
    } else if (updatedUser.role === 'COLLEGE_REP') {
      const college = await this.prisma.college.findUnique({ where: { repUserId: userId } });
      if (college) {
        const extra = (college.extraFields as Record<string, any>) || {};
        await this.prisma.college.update({
          where: { id: college.id },
          data: {
            extraFields: {
              ...extra,
              logoUrl: profileImageUrl,
            },
          },
        });
      }
    }

    return { profileImage: profileImageUrl };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    const isMatch = await argon2.verify(user.passwordHash, currentPassword);
    if (!isMatch) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const passwordHash = await argon2.hash(newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        mustChangePassword: false,
      },
    });
    return { success: true, message: 'Password updated successfully.' };
  }

  // ── Forgot Password ──────────────────────────────────────────────────────
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    
    if (!user) {
      throw new NotFoundException('USER NOT REGISTERED!');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 30 * 1000); // 30 seconds

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetOtp: otp,
        resetOtpExpiry: expiry,
      },
    });

    // Automatically remove OTP from database after 30 seconds
    setTimeout(async () => {
      try {
        const currentUser = await this.prisma.user.findUnique({ where: { id: user.id } });
        // Only clear if the OTP hasn't been overwritten by a newer request
        if (currentUser && currentUser.resetOtp === otp) {
          // If verifyOtp extended the expiry, don't delete it here
          if (currentUser.resetOtpExpiry && currentUser.resetOtpExpiry <= new Date(Date.now() + 5000)) {
            await this.prisma.user.update({
              where: { id: user.id },
              data: { resetOtp: null, resetOtpExpiry: null },
            });
          }
        }
      } catch (err) {
        console.error('Error clearing expired OTP:', err);
      }
    }, 30 * 1000);

    await this.emailService.sendPasswordResetEmail({
      to: user.email,
      otp,
    });

    return { success: true, message: 'OTP sent successfully.' };
  }

  // ── Verify OTP ───────────────────────────────────────────────────────────
  async verifyOtp(email: string, otp: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new NotFoundException('USER NOT REGISTERED!');
    }

    if (user.resetOtp !== otp || !user.resetOtpExpiry || user.resetOtpExpiry < new Date()) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // OTP verified successfully. Extend the expiry to give them time to reset password.
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetOtpExpiry: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      },
    });

    return { success: true, message: 'OTP verified successfully.' };
  }

  // ── Reset Password ───────────────────────────────────────────────────────
  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    
    if (!user) {
      throw new UnauthorizedException('Invalid email or OTP');
    }

    if (
      user.resetOtp !== dto.otp || 
      !user.resetOtpExpiry || 
      user.resetOtpExpiry < new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const passwordHash = await argon2.hash(dto.newPassword);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetOtp: null,
        resetOtpExpiry: null,
      },
    });

    return { success: true, message: 'Password has been reset successfully.' };
  }
}