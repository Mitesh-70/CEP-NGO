import { Body, Controller, Post, HttpException, HttpStatus } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Resend } from 'resend';

class ContactDto {
  @IsString() name!: string;
  @IsEmail() email!: string;
  @IsString() subject!: string;
  @IsString() @MinLength(10) message!: string;
}

@Controller('public/contact')
export class ContactController {
  @Post()
  async submit(@Body() dto: ContactDto) {
    const apiKey = process.env.RESEND_API_KEY;
    const receiver = process.env.CONTACT_RECEIVER_EMAIL || 'admin@sevasaarthi.org';

    if (!apiKey) {
      console.warn('RESEND_API_KEY is not configured.');
      return { received: true, emailed: false, message: 'Email API key not configured.' };
    }

    const resend = new Resend(apiKey);
    try {
      const { data, error } = await resend.emails.send({
        from: 'SevaConnect <onboarding@resend.dev>',
        to: [receiver],
        subject: `Contact Form: ${dto.subject}`,
        html: `
          <h3>New Message from SevaConnect Portal</h3>
          <p><strong>Name:</strong> ${dto.name}</p>
          <p><strong>Email:</strong> ${dto.email}</p>
          <p><strong>Subject:</strong> ${dto.subject}</p>
          <p><strong>Message:</strong></p>
          <p>${dto.message}</p>
        `,
      });

      if (error) {
        console.error('Resend error:', error);
        throw new HttpException(
          'Could not send email: ' + error.message,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      console.log('Email sent:', data);
      return { received: true, emailed: true, data };
    } catch (err) {
      console.error('Failed to send email via Resend:', err);
      if (err instanceof HttpException) {
        throw err;
      }
      throw new HttpException(
        'Could not send email: ' + (err instanceof Error ? err.message : String(err)),
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}