import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto, ResetPasswordDto, VerifyOtpDto } from './dto/forgot-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth-guards';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from '../storage/storage.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly storageService: StorageService,
  ) {}

  // -- POST /auth/register -----------------------------------------------
  @Post('register')
  @ApiOperation({ summary: 'Register a new NGO or College representative' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // -- POST /auth/login --------------------------------------------------
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login and receive JWT cookies' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    const { accessToken, refreshToken, accessMaxAge, refreshMaxAge } =
      await this.authService.issueTokens(user.id, user.role);

    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: isProd ? 'strict' : 'lax',
      secure: isProd,
      maxAge: accessMaxAge,
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: isProd ? 'strict' : 'lax',
      secure: isProd,
      maxAge: refreshMaxAge,
      path: '/auth/refresh',
    });

    return {
      role: user.role,
      userId: user.id,
      mustChangePassword: user.mustChangePassword,
    };
  }

  // -- POST /auth/logout -------------------------------------------------
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear JWT cookies and log out' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token', { path: '/auth/refresh' });
    return { success: true };
  }

  // -- POST /auth/refresh ------------------------------------------------
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh cookie' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken: string | undefined = req.cookies?.refresh_token;
    if (!refreshToken) {
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'No refresh token' });
    }

    const { accessToken, accessMaxAge } =
      await this.authService.refreshAccessToken(refreshToken);

    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: isProd ? 'strict' : 'lax',
      secure: isProd,
      maxAge: accessMaxAge,
    });

    return { success: true };
  }

  // -- POST /auth/register-logo ------------------------------------------
  @Post('register-logo')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload logo for registration (unauthenticated)' })
  async uploadRegisterLogo(
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No image file provided');
    }
    
    const result = await this.storageService.uploadImage(
      file.buffer,
      'ngo-logos',
    );
    
    return { success: true, logoUrl: (result as any).secure_url };
  }

  // -- POST /auth/profile-image -------------------------------------------
  @Post('profile-image')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Upload profile image' })
  async uploadProfileImage(
    @Req() req: Request,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No image file provided');
    }

    const user = req.user as { userId: string; role: string };
    
    const result = await this.storageService.uploadImage(
      file.buffer,
      'profile-images',
    );

    const imageUrl = (result as any).secure_url;

    await this.authService.updateProfileImage(user.userId, imageUrl);

    return { success: true, profileImage: imageUrl };
  }

  // -- GET /auth/me ------------------------------------------------------
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Return the current authenticated user info' })
  me(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.authService.getMe(user.userId);
  }

  // -- POST /auth/change-password -----------------------------------------
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update/change temporary password' })
  changePassword(
    @Req() req: Request,
    @Body() dto: ChangePasswordDto,
  ) {
    const user = req.user as { userId: string; role: string };
    return this.authService.changePassword(user.userId, dto.currentPassword, dto.newPassword);
  }

  // -- POST /auth/forgot-password -----------------------------------------
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset OTP' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  // -- POST /auth/verify-otp ----------------------------------------------
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP for password reset' })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.otp);
  }

  // -- POST /auth/reset-password ------------------------------------------
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using OTP' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
