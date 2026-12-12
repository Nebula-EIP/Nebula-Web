import type { Metadata } from 'next';
import { AuthPage } from '../_components/AuthPage';
import type { AuthField } from '../_components/AuthPage';

export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create your Nebula account.',
};

const fields = [
  {
    id: 'sign-up-name',
    name: 'name',
    label: 'Name',
    type: 'text',
    autoComplete: 'name',
    minLength: 2,
    maxLength: 50,
  },
  {
    id: 'sign-up-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    maxLength: 254,
  },
  {
    id: 'sign-up-password',
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    minLength: 12,
    maxLength: 128,
  },
] as const satisfies readonly AuthField[];

export default function SignUpPage() {
  return (
    <AuthPage
      flow="sign-up"
      title="Create your Nebula account"
      actionLabel="Sign up"
      fields={fields}
      prompt={{
        message: 'Already have an account?',
        linkLabel: 'Sign in',
        href: '/sign-in',
      }}
    />
  );
}
