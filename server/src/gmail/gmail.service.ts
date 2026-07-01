import { Injectable, Logger, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import MailComposer from 'nodemailer/lib/mail-composer';
import * as path from 'path';
import * as fs from 'fs';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { decrypt, encrypt } from '../common/utils/encryption.util';

@Injectable()
export class GmailService {
  private readonly logger = new Logger(GmailService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  private getOAuthClient() {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const redirectUri = this.configService.get<string>('GOOGLE_CALLBACK_URL');

    return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  }

  async refreshAccessToken(user: User): Promise<string> {
    if (!user.refreshToken) {
      throw new UnauthorizedException('No refresh token available. Please log in again with Google.');
    }

    const encryptionKey = this.configService.get<string>('ENCRYPTION_KEY')!;
    const decryptedRefreshToken = decrypt(user.refreshToken, encryptionKey);

    const oauth2Client = this.getOAuthClient();
    oauth2Client.setCredentials({ refresh_token: decryptedRefreshToken });

    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      const newAccessToken = credentials.access_token;

      if (!newAccessToken) {
        throw new Error('Failed to retrieve new access token from Google');
      }

      const encryptedAccessToken = encrypt(newAccessToken, encryptionKey);
      await this.usersService.updateTokens(user.id, { accessToken: encryptedAccessToken });

      this.logger.log(`Refreshed access token for user ${user.email}`);
      return newAccessToken;
    } catch (err: any) {
      this.logger.error(`Failed to refresh access token for ${user.email}: ${err.message}`);
      throw new UnauthorizedException('Failed to refresh Gmail authorization. Please reconnect your account.');
    }
  }

  async sendEmail(
    user: User,
    to: string,
    subject: string,
    htmlBody: string,
    attachmentPath?: string,
    senderName?: string,
  ): Promise<{ messageId: string }> {
    if (!user.accessToken) {
      throw new UnauthorizedException('Gmail access token not found. Please log in again.');
    }

    const encryptionKey = this.configService.get<string>('ENCRYPTION_KEY')!;
    let decryptedAccessToken = decrypt(user.accessToken, encryptionKey);
    let decryptedRefreshToken = user.refreshToken ? decrypt(user.refreshToken, encryptionKey) : undefined;

    const oauth2Client = this.getOAuthClient();
    oauth2Client.setCredentials({
      access_token: decryptedAccessToken,
      refresh_token: decryptedRefreshToken,
    });

    const sendWithClient = async (authClient: any) => {
      const gmail = google.gmail({ version: 'v1', auth: authClient });

      const fromName = senderName || user.name || 'Job Application';

      // Clean text version for multipart email
      const plainText = htmlBody.replace(/<[^>]*>?/gm, '');

      // If htmlBody does not already contain HTML block tags, format paragraphs and line breaks
      let formattedContent = htmlBody;
      if (!/<(p|br|div|table|h1|h2|h3|ul|ol|li)[^>]*>/i.test(htmlBody)) {
        formattedContent = htmlBody
          .replace(/\r\n/g, '\n')
          .split(/\n\s*\n/)
          .map((paragraph) => {
            const lines = paragraph.trim().replace(/\n/g, '<br />');
            return `<p style="margin: 0 0 16px 0; line-height: 1.6;">${lines}</p>`;
          })
          .join('');
      }

      // Professional email wrapper with modern typography and clean spacing
      const htmlWrapper = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1f2937; background-color: #ffffff; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 0; padding: 8px 0; color: #1f2937;">
    ${formattedContent}
  </div>
</body>
</html>
      `.trim();

      const mailOptions: any = {
        from: `${fromName} <${user.email}>`,
        to,
        subject,
        text: plainText,
        html: htmlWrapper,
      };

      if (attachmentPath && fs.existsSync(attachmentPath)) {
        mailOptions.attachments = [
          {
            filename: path.basename(attachmentPath),
            path: attachmentPath,
            contentType: 'application/pdf',
          },
        ];
      }

      const mail = new MailComposer(mailOptions);
      const messageBuffer = await mail.compile().build();

      const encodedMessage = Buffer.from(messageBuffer)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const res = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });

      return { messageId: res.data.id! };
    };

    try {
      return await sendWithClient(oauth2Client);
    } catch (err: any) {
      if (err.code === 401 || err.status === 401 || err.message?.includes('invalid_grant')) {
        this.logger.warn(`AccessToken expired for ${user.email}. Attempting refresh...`);
        const newAccessToken = await this.refreshAccessToken(user);
        oauth2Client.setCredentials({ access_token: newAccessToken });
        return await sendWithClient(oauth2Client);
      } else if (err.code === 429 || err.status === 429 || err.message?.includes('Rate Limit')) {
        throw new HttpException('Gmail API rate limit exceeded. Please try again later.', HttpStatus.TOO_MANY_REQUESTS);
      }
      this.logger.error(`Error sending email via Gmail API: ${err.message}`);
      throw err;
    }
  }
}
