import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { encrypt } from '../common/utils/encryption.util';
import { User } from '../users/entities/user.entity';

interface GoogleUserData {
  googleId: string;
  email: string;
  name: string;
  picture: string | null;
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateGoogleUser(googleUserData: GoogleUserData): Promise<string> {
    const encryptionKey = this.configService.get<string>('ENCRYPTION_KEY')!;

    let user = await this.usersService.findByGoogleId(googleUserData.googleId);

    const encryptedAccessToken = googleUserData.accessToken
      ? encrypt(googleUserData.accessToken, encryptionKey)
      : null;

    const encryptedRefreshToken = googleUserData.refreshToken
      ? encrypt(googleUserData.refreshToken, encryptionKey)
      : null;

    if (user) {
      await this.usersService.updateTokens(user.id, {
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken ?? user.refreshToken,
        name: googleUserData.name,
        picture: googleUserData.picture,
      });

      this.logger.log(`Existing user logged in: ${user.email}`);
    } else {
      user = await this.usersService.create({
        googleId: googleUserData.googleId,
        email: googleUserData.email,
        name: googleUserData.name,
        picture: googleUserData.picture,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
      });

      this.logger.log(`New user created: ${user.email}`);
    }

    return this.login(user);
  }

  login(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    return this.jwtService.sign(payload);
  }
}
