import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import {
  createSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from '../auth/auth.constants';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { LinkedOAuthAccountDto } from './dto/linked-oauth-account.dto';
import { PublicUserDto } from './dto/public-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type { LinkedOAuthAccount, PublicUser } from './user.types';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
@UseGuards(SessionAuthGuard)
@ApiCookieAuth(SESSION_COOKIE_NAME)
export class UsersController {
  private readonly production: boolean;

  constructor(
    private readonly usersService: UsersService,
    configService: ConfigService,
  ) {
    this.production = configService.get<string>('NODE_ENV') === 'production';
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Update the authenticated user profile (name, bio, avatar URL)',
  })
  @ApiOkResponse({
    description: 'Updated user profile.',
    type: PublicUserDto,
  })
  @ApiBadRequestResponse({
    description: 'Request body failed validation rules.',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired session cookie.',
  })
  updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() input: UpdateProfileDto,
  ): Promise<PublicUser> {
    return this.usersService.updateProfile(request.user.id, input);
  }

  @Patch('me/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary:
      'Change the current password or set an initial password for OAuth-only accounts',
  })
  @ApiNoContentResponse({
    description: 'Password updated and pending reset tokens invalidated.',
  })
  @ApiBadRequestResponse({
    description:
      'Validation failed, current password is missing (CURRENT_PASSWORD_REQUIRED), current password is incorrect (INVALID_CURRENT_PASSWORD), or new password matches current password (PASSWORD_UNCHANGED).',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired session cookie.',
  })
  async updatePassword(
    @Req() request: AuthenticatedRequest,
    @Body() input: UpdatePasswordDto,
  ): Promise<void> {
    await this.usersService.updatePassword(request.user.id, input);
  }

  @Get('me/oauth')
  @ApiOperation({
    summary:
      'List OAuth2 identity providers linked to the authenticated account',
  })
  @ApiOkResponse({
    description: 'List of linked OAuth providers without sensitive tokens.',
    type: LinkedOAuthAccountDto,
    isArray: true,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired session cookie.',
  })
  listOAuthAccounts(
    @Req() request: AuthenticatedRequest,
  ): Promise<LinkedOAuthAccount[]> {
    return this.usersService.listLinkedOAuthAccounts(request.user.id);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary:
      'Permanently delete the authenticated user account and clear the session cookie',
  })
  @ApiNoContentResponse({
    description: 'Account deleted and session cookie cleared.',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired session cookie.',
  })
  async deleteAccount(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.usersService.deleteAccount(request.user.id);
    response.clearCookie(
      SESSION_COOKIE_NAME,
      createSessionCookieOptions(this.production),
    );
  }
}
