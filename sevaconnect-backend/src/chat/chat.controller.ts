import { Controller, Get, Post, Body, Param, Req, Res, Query, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiConsumes } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ChatService } from './chat.service';
import { StorageService } from '../storage/storage.service';

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly storageService: StorageService,
  ) {}

  @Get('partners')
  @ApiOperation({ summary: 'Get list of registered associations to chat with' })
  async getPartners(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.chatService.getPartners(user.userId, user.role);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get current active conversations' })
  async getConversations(@Req() req: Request) {
    const user = req.user as { userId: string; role: string };
    return this.chatService.getConversations(user.userId);
  }

  @Get('messages/:partnerId')
  @ApiOperation({ summary: 'Get chat message history with a partner' })
  async getMessages(@Req() req: Request, @Param('partnerId') partnerId: string) {
    const user = req.user as { userId: string; role: string };
    return this.chatService.getMessages(user.userId, partnerId);
  }

  @Post('upload-attachment')
  @ApiOperation({ summary: 'Upload a chat attachment' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  }))
  async uploadAttachment(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    let url = '';
    const isImage = file.mimetype.startsWith('image/');
    
    if (isImage) {
      const result = await this.storageService.uploadImage(file.buffer, 'chat-attachments') as any;
      url = result.secure_url;
    } else {
      const extension = file.originalname.split('.').pop();
      const uniqueKey = `chat-attachments/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${extension}`;
      const key = await this.storageService.uploadDocument(file.buffer, uniqueKey);
      
      // Return a local URL that redirects to a freshly signed S3 URL when accessed
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      url = `${baseUrl}/api/chat/download?key=${encodeURIComponent(key)}`;
    }

    return {
      success: true,
      data: {
        url,
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
      }
    };
  }

  @Get('download')
  @ApiOperation({ summary: 'Download a private chat attachment' })
  async downloadAttachment(@Query('key') key: string, @Res() res: Response) {
    if (!key) throw new BadRequestException('Key is required');
    try {
      // Generate a signed URL valid for 5 minutes
      const signedUrl = await this.storageService.getSignedDocumentUrl(key, 300);
      return res.redirect(signedUrl);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to generate download link' });
    }
  }

  @Post('messages')
  @ApiOperation({ summary: 'Send a message' })
  async sendMessage(
    @Req() req: Request,
    @Body() body: { 
      recipientId: string; 
      content: string;
      attachmentUrl?: string;
      attachmentName?: string;
      attachmentSize?: number;
      attachmentType?: string;
    },
  ) {
    const user = req.user as { userId: string; role: string };
    return this.chatService.sendMessage(
      user.userId, 
      body.recipientId, 
      body.content,
      body.attachmentUrl,
      body.attachmentName,
      body.attachmentSize,
      body.attachmentType
    );
  }
}
