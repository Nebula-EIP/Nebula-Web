import { forwardRef, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MailModule } from '../mail/mail.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { SESSION_DURATION_SECONDS } from './auth.constants';
import { AuthService } from './auth.service';
import { OAuthService } from './oauth.service';
import { SessionAuthGuard } from './session-auth.guard';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    MailModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: SESSION_DURATION_SECONDS },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, OAuthService, SessionAuthGuard],
  exports: [AuthService, SessionAuthGuard],
})
export class AuthModule {}
