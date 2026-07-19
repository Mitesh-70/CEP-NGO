import { Controller, Get, Put, Post, Body, Req, UseGuards, Param, UseInterceptors, UploadedFiles, BadGatewayException } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { NgoService } from './ngo.service';
import { UpdateNgoProfileDto } from './dto/update-profile.dto';
import { StorageService } from '../storage/storage.service';

@ApiTags('ngo')
@ApiBearerAuth()
@Controller('ngo')
export class NgoController {
  constructor(
    private readonly ngoService: NgoService,
    private readonly storageService: StorageService,
  ) {}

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

  @Get('gallery')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'Get gallery posts for logged in NGO' })
  async getMyGallery(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    const profile = await this.ngoService.getProfile(user.userId);
    return this.ngoService.getGalleryPosts(profile.data.id);
  }

  @Post('gallery')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @UseInterceptors(FilesInterceptor('images', 25))
  @ApiOperation({ summary: 'Create a new gallery post' })
  async createGalleryPost(
    @Req() req: Request,
    @Body('caption') caption: string,
    @UploadedFiles() files: any[],
  ) {
    const user = req.user as { userId: string; role: string };
    const safeFiles = files ?? [];

    try {
      let imageUrls: string[] = [];

      if (safeFiles.length > 0) {
        // Upload files to cloudinary concurrently
        const uploadPromises = safeFiles.map(file => 
          this.storageService.uploadImage(file.buffer, 'ngo-gallery')
        );
        const results = await Promise.all(uploadPromises);
        imageUrls = results.map((res: any) => res.secure_url);
      }

      return this.ngoService.createGalleryPost(user.userId, caption, imageUrls);
    } catch (err) {
      console.error('[Gallery] Error creating gallery post:', err?.message || err);
      if (err?.http_code === 403 || err?.message?.includes('403')) {
        throw new BadGatewayException(
          'Image upload failed: Cloudinary account does not allow uploads. Please enable unsigned uploads in your Cloudinary dashboard, or contact support.'
        );
      }
      throw err;
    }
  }
}

