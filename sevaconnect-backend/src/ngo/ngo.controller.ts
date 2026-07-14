import { Controller, Get, Put, Body, Req, UseGuards, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { NgoService } from './ngo.service';
import { UpdateNgoProfileDto } from './dto/update-profile.dto';

@ApiTags('ngo')
@ApiBearerAuth()
@Controller('ngo')
export class NgoController {
  constructor(private readonly ngoService: NgoService) {}

  // ── Public: list all NGOs for the public NGOs directory ──────────────────
  @Get('public')
  @ApiOperation({ summary: 'Public: list all registered NGOs' })
  getPublicNgos() {
    return this.ngoService.getPublicList();
  }

  // ── Public: gallery posts for a specific NGO ──────────────────────────────
  @Get(':id/gallery')
  @ApiOperation({ summary: 'Public: get gallery posts for a specific NGO' })
  getGallery(@Param('id') id: string) {
    return this.ngoService.getGalleryPosts(id);
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'Get NGO representative dashboard metrics' })
  async getDashboard(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.ngoService.getDashboard(user.userId);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'Get full NGO profile details' })
  async getProfile(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.ngoService.getProfile(user.userId);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'Update NGO profile details' })
  async updateProfile(@Req() req: Request, @Body() dto: UpdateNgoProfileDto) {
    const user = req.user as { userId: string; role: string };
    return this.ngoService.updateProfile(user.userId, dto);
  }
}

