export type PublicUser = Readonly<{
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}>;

export type UserWithPassword = PublicUser &
  Readonly<{
    passwordHash: string | null;
  }>;
