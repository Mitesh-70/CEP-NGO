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
    const brevoApiKey = process.env.BREVO_API_KEY?.trim();
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const receiver = process.env.EMAIL?.trim();

    if (!receiver) {
      console.warn('EMAIL is not configured.');
      return { received: false, emailed: false, message: 'Receiver email is not configured.' };
    }

    if (!brevoApiKey && !resendApiKey) {
      console.warn('Neither BREVO_API_KEY nor RESEND_API_KEY is configured.');
      return { received: true, emailed: false, message: 'Email API keys not configured.' };
    }

    let brevoError: any = null;

    // Try Brevo first if available
    if (brevoApiKey) {
      try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            sender: { 
              name: "SevaConnect Platform", 
              email: receiver 
            },
            to: [
              { email: receiver }
            ],
            replyTo: { email: dto.email, name: dto.name },
            subject: `Contact Form: ${dto.subject}`,
            htmlContent: `
              <h3>New Message from SevaConnect Portal</h3>
              <p><strong>Name:</strong> ${dto.name}</p>
              <p><strong>Email:</strong> ${dto.email}</p>
              <p><strong>Subject:</strong> ${dto.subject}</p>
              <p><strong>Message:</strong></p>
              <p>${dto.message}</p>
            `
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unknown Brevo error');
        }

        console.log('Email sent via Brevo:', data);
        return { received: true, emailed: true, provider: 'brevo', data };
      } catch (err) {
        console.warn('Failed to send email via Brevo, falling back to Resend:', err);
        brevoError = err;
      }
    }

    // Fallback to Resend
    if (resendApiKey) {
      console.log('Attempting to send email via Resend fallback...');
      const resend = new Resend(resendApiKey);
      try {
        const { data, error } = await resend.emails.send({
          from: `SevaConnect <${receiver}>`,
          to: [receiver],
          replyTo: dto.email,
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
          throw new Error(error.message);
        }

        console.log('Email sent via Resend:', data);
        return { received: true, emailed: true, provider: 'resend', data };
      } catch (err) {
        console.error('Failed to send email via Resend fallback:', err);
        throw new HttpException(
          'Could not send email via any provider. ' + (err instanceof Error ? err.message : String(err)),
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    } else {
      // If we failed Brevo and don't have a Resend key
      throw new HttpException(
        'Could not send email via Brevo and no Resend fallback key configured. Error: ' + (brevoError instanceof Error ? brevoError.message : String(brevoError)),
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}