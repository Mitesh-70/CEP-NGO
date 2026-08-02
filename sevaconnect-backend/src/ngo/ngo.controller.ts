import { Controller, Get, Put, Post, Delete, Body, Req, UseGuards, Param, UseInterceptors, UploadedFiles, BadGatewayException, HttpException, HttpStatus } from '@nestjs/common';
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
        // Upload files to cloudinary in chunks of 3 to avoid connection errors
        for (let i = 0; i < safeFiles.length; i += 3) {
          const chunk = safeFiles.slice(i, i + 3);
          const uploadPromises = chunk.map(file => 
            this.storageService.uploadImage(file.buffer, 'ngo-gallery')
          );
          const results = await Promise.all(uploadPromises);
          imageUrls.push(...results.map((res: any) => res.secure_url));
        }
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

  @Put('gallery/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @UseInterceptors(FilesInterceptor('images', 25))
  @ApiOperation({ summary: 'Update a gallery post' })
  async updateGalleryPost(
    @Req() req: Request,
    @Param('id') id: string,
    @Body('caption') caption: string,
    @Body('existingImages') existingImages: string, // stringified JSON array
    @UploadedFiles() files: any[],
  ) {
    const user = req.user as { userId: string; role: string };
    const safeFiles = files ?? [];
    const parsedExisting = existingImages ? JSON.parse(existingImages) : [];

    try {
      let newImageUrls: string[] = [];
      if (safeFiles.length > 0) {
        // Upload files to cloudinary in chunks of 3 to avoid connection errors
        for (let i = 0; i < safeFiles.length; i += 3) {
          const chunk = safeFiles.slice(i, i + 3);
          const uploadPromises = chunk.map(file => 
            this.storageService.uploadImage(file.buffer, 'ngo-gallery')
          );
          const results = await Promise.all(uploadPromises);
          newImageUrls.push(...results.map((res: any) => res.secure_url));
        }
      }

      const finalImages = [...parsedExisting, ...newImageUrls];
      return this.ngoService.updateGalleryPost(user.userId, id, caption, finalImages);
    } catch (err) {
      console.error('[Gallery] Error updating gallery post:', err?.message || err);
      if (err?.http_code === 403 || err?.message?.includes('403')) {
        throw new HttpException('Storage error, possibly auth related', HttpStatus.FORBIDDEN);
      }
      throw new HttpException('Failed to update gallery post', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete('gallery/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'Delete a gallery post' })
  async deleteGalleryPost(
    @Req() req: Request,
    @Param('id') id: string
  ) {
    const user = (req as any).user;
    return this.ngoService.deleteGalleryPost(user.userId, id);
  }
}

