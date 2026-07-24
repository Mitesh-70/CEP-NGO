import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private resendClient: Resend | null = null;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const resendKey = process.env.RESEND_API_KEY;

    if (resendKey) {
      this.logger.log('[EmailService] Initializing Resend client as primary email provider.');
      this.resendClient = new Resend(resendKey);
    } else if (host && user && pass) {
      this.logger.log(`[EmailService] Initializing SMTP transporter: host=${host}, port=${port}, user=${user}`);
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: {
          user,
          pass,
        },
      });
    } else {
      this.logger.warn(
        '[EmailService] Neither Resend API key nor SMTP credentials are fully configured. Falling back to log-only mock transporter.',
      );
    }
  }

  /**
   * Sends a professional onboarding approval email with credentials and security warnings.
   */
  async sendApprovalEmail(params: {
    to: string;
    orgName: string;
    tempPassword: string;
    role: 'NGO' | 'COLLEGE';
  }): Promise<{ success: boolean; error?: string }> {
    const from = process.env.SMTP_FROM || 'no-reply@sevasaarthi.org';
    const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`;
    const roleLabel = params.role === 'NGO' ? 'NGO' : 'College/Institute';

    const subject = `Welcome to SevaSaarthi - Registration Approved!`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SevaSaarthi Onboarding</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4faf4;
            color: #333333;
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 16px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
            border: 1px solid #e2ebd9;
            overflow: hidden;
          }
          .header {
            background-color: #15803D;
            padding: 32px;
            text-align: center;
          }
          .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .header span {
            color: #bbf7d0;
          }
          .content {
            padding: 32px;
            line-height: 1.6;
          }
          .content h2 {
            font-size: 20px;
            font-weight: 700;
            color: #111827;
            margin-top: 0;
          }
          .credential-box {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
          }
          .credential-row {
            margin-bottom: 12px;
            font-size: 14px;
          }
          .credential-row:last-child {
            margin-bottom: 0;
          }
          .label {
            font-weight: bold;
            color: #4b5563;
          }
          .value {
            font-family: monospace;
            font-weight: bold;
            color: #1f2937;
            background-color: #f3f4f6;
            padding: 4px 8px;
            border-radius: 6px;
            border: 1px solid #e5e7eb;
          }
          .btn-container {
            text-align: center;
            margin: 32px 0;
          }
          .btn {
            background-color: #15803D;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 28px;
            font-weight: bold;
            border-radius: 8px;
            display: inline-block;
            box-shadow: 0 4px 12px rgba(21, 128, 61, 0.2);
          }
          .btn:hover {
            background-color: #116932;
          }
          .security-notice {
            background-color: #fffbeb;
            border: 1px solid #fef3c7;
            border-left: 4px solid #d97706;
            border-radius: 8px;
            padding: 16px;
            font-size: 13px;
            color: #92400e;
            margin-top: 24px;
          }
          .footer {
            background-color: #f9fafb;
            padding: 24px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Seva<span>Saarthi</span></h1>
          </div>
          <div class="content">
            <h2>Registration Approved!</h2>
            <p>Dear Representative,</p>
            <p>We are pleased to inform you that your application to register <strong>${params.orgName}</strong> as a <strong>${roleLabel}</strong> on SevaSaarthi has been successfully reviewed and approved by our administrators.</p>
            <p>You can now log in to the portal using the temporary credentials provided below:</p>
            
            <div class="credential-box">
              <div class="credential-row">
                <span class="label">Organization Name:</span> <span>${params.orgName}</span>
              </div>
              <div class="credential-row">
                <span class="label">Registered Email:</span> <span>${params.to}</span>
              </div>
              <div class="credential-row">
                <span class="label">Temporary Password:</span> <span class="value">${params.tempPassword}</span>
              </div>
            </div>

            <div class="btn-container">
              <a href="${loginUrl}" class="btn" target="_blank">Access Portal Login</a>
            </div>

            <div class="security-notice">
              <strong>⚠️ SECURITY NOTICE:</strong><br>
              This login password is temporary and has been automatically generated. You will be required to change your password immediately upon your first login to protect your account.
            </div>
          </div>
          <div class="footer">
            &copy; 2026 SevaSaarthi CEP Collaboration Platform. All rights reserved.
          </div>
        </div>
      </body>
      </html>
    `;

    const sender = process.env.SMTP_FROM || 'SevaConnect <onboarding@resend.dev>';
    this.logger.log(`[EmailService] Attempting to send approval email to: ${params.to}`);

    try {
      if (this.resendClient) {
        const { data, error } = await this.resendClient.emails.send({
          from: sender,
          to: params.to,
          subject,
          html,
        });

        if (error) {
          throw new Error(error.message);
        }

        this.logger.log(`[EmailService] Email successfully sent via Resend API to ${params.to}`);
        return { success: true };
      } else if (this.transporter) {
        await this.transporter.sendMail({
          from: sender,
          to: params.to,
          subject,
          html,
        });
        this.logger.log(`[EmailService] Approval email successfully sent via SMTP to ${params.to}`);
        return { success: true };
      } else {
        this.logger.log(`[EmailService MOCK] Sending email to: ${params.to}\nSubject: ${subject}\nPassword: ${params.tempPassword}`);
        return { success: true };
      }
    } catch (err: any) {
      this.logger.error(`[EmailService] Failed to send email to ${params.to}: ${err.message}`, err.stack);
      return { success: false, error: err.message };
    }
  }
}
