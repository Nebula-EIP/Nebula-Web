import type { Metadata } from 'next';
import { AuthPage } from '../_components/AuthPage';
import type { AuthField } from '../_components/AuthPage';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Nebula account.',
};

const fields = [
  {
    id: 'sign-in-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    maxLength: 254,
  },
  {
    id: 'sign-in-password',
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'current-password',
    maxLength: 128,
    helper: {
      message: 'Forgot your password?',
      linkLabel: 'Reset it',
      href: '/forgot-password',
    },
  },
] as const satisfies readonly AuthField[];

export default function SignInPage() {
  return (
    <AuthPage
      flow="sign-in"
      title="Sign in to Nebula"
      actionLabel="Sign in"
      fields={fields}
      prompt={{
        message: 'New to Nebula?',
        linkLabel: 'Sign up',
        href: '/sign-up',
      }}
    />
  );
}
