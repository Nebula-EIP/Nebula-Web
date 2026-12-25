import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordFlow } from './ResetPasswordFlow';

export const metadata: Metadata = {
  title: 'Reset password',
  description: 'Choose a new password for your Nebula account.',
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordFlow />
    </Suspense>
  );
}
