import { Controller, Post, Get, Param, UseGuards, UseInterceptors, UploadedFile, Req, BadRequestException, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import 'multer';

@Controller('document')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('upload')
  @Roles('NGO_REP', 'COLLEGE_REP')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) throw new BadRequestException('File is required');
    return this.documentService.uploadDocument(file, req.user);
  }

  @Get()
  @Roles('NGO_REP', 'COLLEGE_REP')
  async getMyDocuments(@Req() req: any) {
    return this.documentService.getMyDocuments(req.user);
  }

  @Get(':id/view')
  @Roles('NGO_REP', 'COLLEGE_REP', 'ADMIN')
  async getDocumentViewUrl(@Param('id') id: string, @Req() req: any, @Query('download') download?: string) {
    return this.documentService.getDocumentViewUrl(id, req.user, download === 'true');
  }
}
