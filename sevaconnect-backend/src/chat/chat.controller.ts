import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ChatService } from './chat.service';

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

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

  @Post('messages')
  @ApiOperation({ summary: 'Send a message' })
  async sendMessage(
    @Req() req: Request,
    @Body() body: { recipientId: string; content: string },
  ) {
    const user = req.user as { userId: string; role: string };
    return this.chatService.sendMessage(user.userId, body.recipientId, body.content);
  }
}
