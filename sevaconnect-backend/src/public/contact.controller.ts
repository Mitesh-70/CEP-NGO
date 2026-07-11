import { Body, Controller, Post } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';

class ContactDto {
  @IsString() name!: string;
  @IsEmail() email!: string;
  @IsString() subject!: string;
  @IsString() @MinLength(10) message!: string;
}

@Controller('public/contact')
export class ContactController {
  @Post()
  async submit(@Body() dto: ContactDto)     {
    // Queue a notification/email job here (BullMQ) rather than sending inline.
    return { received: true };
  }
}