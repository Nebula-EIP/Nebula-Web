'use client';

import { useSearchParams } from 'next/navigation';
import { Card, LinkButton } from '@/components';
import {
  SpatialBlock,
  SpatialCanvas,
  SpatialConnection,
} from '@/components/spatial/SpatialCanvas';
import { AuthComment, AuthPage } from '../_components/AuthPage';
import type { AuthField } from '../_components/AuthPage';

const fields = [
  {
    id: 'reset-password-new',
    name: 'password',
    label: 'New password',
    type: 'password',
    autoComplete: 'new-password',
    minLength: 12,
    maxLength: 128,
  },
  {
    id: 'reset-password-confirm',
    name: 'confirmPassword',
    label: 'Confirm password',
    type: 'password',
    autoComplete: 'new-password',
    minLength: 12,
    maxLength: 128,
    matchesField: 'password',
    mismatchMessage: 'Passwords do not match.',
  },
] as const satisfies readonly AuthField[];

const MISSING_TOKEN_BLOCK_ID = 'reset-token-missing';
const MISSING_ACTION_BLOCK_ID = 'reset-token-action';

export function ResetPasswordFlow() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  if (!token) {
    return (
      <main className="flex flex-1 items-center py-section">
        <section aria-labelledby="reset-missing-title" className="w-full">
          <h1 id="reset-missing-title" className="sr-only">
            Invalid password reset link
          </h1>

          <SpatialCanvas
            movementBoundary="parent"
            className="mx-auto grid min-h-[32rem] w-full max-w-5xl items-center gap-section px-6 sm:px-10 lg:grid-cols-[minmax(0,28rem)_8rem_minmax(12rem,1fr)] lg:gap-0 lg:px-0"
          >
            <div className="flex min-w-0 flex-col gap-group lg:col-start-1">
              <SpatialBlock blockId={MISSING_TOKEN_BLOCK_ID} className="w-full">
                <Card
                  header="Invalid or missing reset link"
                  data-spatial-drag-handle
                >
                  <p className="text-center text-content-secondary">
                    This password reset link is missing or incomplete. Request a
                    new recovery email to choose a new password.
                  </p>
                </Card>
              </SpatialBlock>
            </div>

            <div className="flex min-w-0 flex-col items-center gap-3 lg:col-start-3">
              <SpatialBlock blockId="auth-prompt">
                <AuthComment
                  message="Remember your password?"
                  linkLabel="Sign in"
                  href="/sign-in"
                  pointerSide="bottom"
                />
              </SpatialBlock>
              <SpatialBlock blockId={MISSING_ACTION_BLOCK_ID}>
                <LinkButton
                  href="/forgot-password"
                  showPort={false}
                  className="min-h-24 w-full min-w-48 sm:min-h-32"
                  wrapperClassName="w-full sm:w-auto"
                >
                  Request new link
                </LinkButton>
              </SpatialBlock>
            </div>

            <SpatialConnection
              from={MISSING_TOKEN_BLOCK_ID}
              to={MISSING_ACTION_BLOCK_ID}
              status="error"
            />
          </SpatialCanvas>
        </section>
      </main>
    );
  }

  return (
    <AuthPage
      flow="reset-password"
      title="Choose a new password"
      actionLabel="Update password"
      fields={fields}
      resetToken={token}
      prompt={{
        message: 'Remember your password?',
        linkLabel: 'Sign in',
        href: '/sign-in',
      }}
    />
  );
}
