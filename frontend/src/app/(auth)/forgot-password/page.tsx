import type { Metadata } from 'next';
import { AuthPage } from '../_components/AuthPage';
import type { AuthField } from '../_components/AuthPage';

export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Request a link to reset your Nebula password.',
};

const fields = [
  {
    id: 'forgot-password-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    maxLength: 254,
  },
] as const satisfies readonly AuthField[];

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      flow="forgot-password"
      title="Reset your password"
      actionLabel="Send reset link"
      fields={fields}
      prompt={{
        message: 'Remember your password?',
        linkLabel: 'Sign in',
        href: '/sign-in',
      }}
    />
  );
}
