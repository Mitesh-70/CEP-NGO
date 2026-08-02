import { Controller, Get, Put, Body, Req, UseGuards, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CollegeService } from './college.service';
import { UpdateCollegeProfileDto } from './dto/update-profile.dto';

@ApiTags('college')
@ApiBearerAuth()
@Controller('college')
export class CollegeController {
  constructor(private readonly collegeService: CollegeService) {}

  // ── Public: list all Colleges ────────────────────────────────────────────
  @Get('public')
  @ApiOperation({ summary: 'Public: list all registered colleges' })
  getPublicColleges() {
    return this.collegeService.getPublicList();
  }

  @Get('public/:id')
  @ApiOperation({ summary: 'Public: get a single college by ID' })
  getPublicCollegeById(@Param('id') id: string) {
    return this.collegeService.getPublicById(id);
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('COLLEGE_REP')
  @ApiOperation({ summary: 'Get college dashboard metrics and activities' })
  async getDashboard(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.collegeService.getDashboard(user.userId);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('COLLEGE_REP')
  @ApiOperation({ summary: 'Get full College profile details' })
  async getProfile(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.collegeService.getProfile(user.userId);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('COLLEGE_REP')
  @ApiOperation({ summary: 'Update College profile details' })
  async updateProfile(@Req() req: Request, @Body() dto: UpdateCollegeProfileDto) {
    const user = req.user as { userId: string; role: string };
    return this.collegeService.updateProfile(user.userId, dto);
  }
}
