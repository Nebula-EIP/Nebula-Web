import type { Request } from 'express';
import type { PublicUser } from '../users/user.types';

export type SessionPayload = Readonly<{
  sub: string;
}>;

export type AuthenticatedRequest = Request & {
  user: PublicUser;
};
