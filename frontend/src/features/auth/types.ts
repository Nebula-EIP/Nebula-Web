export type AuthUser = Readonly<{
  id: string;
  name: string;
  email: string;
  createdAt: string;
}>;

export type SignUpInput = Readonly<{
  name: string;
  email: string;
  password: string;
}>;

export type SignInInput = Readonly<{
  email: string;
  password: string;
}>;
