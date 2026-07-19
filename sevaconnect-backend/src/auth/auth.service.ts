import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import ms, { StringValue } from 'ms';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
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
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: dto.role,
        status: 'PENDING_VERIFICATION',
      },
    });

    let entityId = '';

    if (dto.role === 'NGO_REP') {
      const ngo = await this.prisma.ngo.create({
        data: {
          repUserId: user.id,
          name: dto.ngoName?.trim() || 'Unnamed NGO',
          registrationNumber: dto.registrationNumber?.trim() || '',
          domainCategory: dto.domainCategory?.trim() || 'General',
        },
      });
      entityId = ngo.id;
    } else {
      const college = await this.prisma.college.create({
        data: {
          repUserId: user.id,
          name: dto.collegeName?.trim() || 'Unnamed College',
          affiliatedUniversity: dto.affiliatedUniversity?.trim() || '',
        },
      });
      entityId = college.id;
    }

    await this.prisma.adminNotification.create({
      data: {
        type: dto.role === 'NGO_REP' ? 'NGO_REGISTERED' : 'COLLEGE_REGISTERED',
        title: `New ${dto.role === 'NGO_REP' ? 'NGO' : 'College'} Registration`,
        message: `${dto.email} has registered and is awaiting approval.`,
        entityType: dto.role === 'NGO_REP' ? 'Ngo' : 'College',
        entityId: entityId,
      }
    });

    return {
      success: true,
      message: 'Registration successful. You can now log in.',
    };
  }

  // ── Get current user profile ──────────────────────────────────────────
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ngo: true, college: true },
    });
    if (!user) throw new UnauthorizedException('Session expired');

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      name: user.ngo?.name ?? user.college?.name ?? user.email,
      ngoId: user.ngo?.id ?? null,
      collegeId: user.college?.id ?? null,
      profileImage: user.profileImage,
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
    return this.prisma.user.update({
      where: { id: userId },
      data: { profileImage: profileImageUrl },
      select: { profileImage: true },
    });
  }
}