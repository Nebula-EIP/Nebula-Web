'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Button,
  CommentBubble,
  FormField,
  IconButton,
  Input,
  PasswordInput,
  Tooltip,
} from '@/components';
import type { CommentPointerSide } from '@/components';
import {
  SpatialBlock,
  SpatialCanvas,
  SpatialConnection,
} from '@/components/spatial/SpatialCanvas';
import {
  ApiError,
  getOAuthUrl,
  requestPasswordReset,
  resetPassword,
  signIn,
  signUp,
} from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';

export type AuthCommentContent = Readonly<{
  message: string;
  linkLabel: string;
  href: string;
}>;

export type AuthField = Readonly<{
  id: string;
  name: string;
  label: string;
  type: 'email' | 'password' | 'text';
  autoComplete: string;
  minLength?: number;
  maxLength?: number;
  matchesField?: string;
  mismatchMessage?: string;
  helper?: AuthCommentContent;
}>;

export type AuthFlow =
  'sign-up' | 'sign-in' | 'forgot-password' | 'reset-password';

export type AuthPageProps = Readonly<{
  flow: AuthFlow;
  title: string;
  actionLabel: string;
  fields: readonly AuthField[];
  prompt: AuthCommentContent;
  resetToken?: string;
}>;

const ACTION_BLOCK_ID = 'auth-action';

export function AuthPage({
  flow,
  title,
  actionLabel,
  fields,
  prompt,
  resetToken,
}: AuthPageProps) {
  const router = useRouter();
  const { authenticate } = useAuth();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [invalidFields, setInvalidFields] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [submissionError, setSubmissionError] = useState<string>();
  const [submissionErrorLink, setSubmissionErrorLink] =
    useState<Pick<AuthCommentContent, 'linkLabel' | 'href'>>();
  const [confirmationMessage, setConfirmationMessage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('oauth_error');
    const resetStatus = params.get('reset');

    if (oauthError) {
      queueMicrotask(() => {
        setSubmissionError(oauthError);
      });
    } else if (flow === 'sign-in' && resetStatus === 'success') {
      queueMicrotask(() => {
        setConfirmationMessage(
          'Your password has been updated. Sign in with your new password.',
        );
      });
    }
  }, [flow]);

  async function handleSubmission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const nextErrors: Record<string, string> = {};

    for (const field of fields) {
      const input = form.elements.namedItem(field.name);
      if (!(input instanceof HTMLInputElement)) continue;

      if (!input.value.trim()) {
        nextErrors[field.id] = `${field.label} is required.`;
      } else if (field.type === 'email' && input.validity.typeMismatch) {
        nextErrors[field.id] = 'Enter a valid email address.';
      } else if (field.minLength && input.value.length < field.minLength) {
        nextErrors[field.id] =
          `${field.label} must contain at least ${field.minLength} characters.`;
      } else if (field.matchesField) {
        const targetInput = form.elements.namedItem(field.matchesField);
        if (
          targetInput instanceof HTMLInputElement &&
          input.value !== targetInput.value
        ) {
          nextErrors[field.id] =
            field.mismatchMessage ?? 'Passwords do not match.';
        }
      }
    }

    setErrors(nextErrors);
    setInvalidFields(new Set(Object.keys(nextErrors)));
    setSubmissionError(undefined);
    setSubmissionErrorLink(undefined);
    setConfirmationMessage(undefined);

    const firstInvalidField = fields.find((field) => nextErrors[field.id]);
    if (firstInvalidField) {
      requestAnimationFrame(() => {
        document.getElementById(firstInvalidField.id)?.focus();
      });
      return;
    }

    const values = Object.fromEntries(
      fields.map((field) => {
        const input = form.elements.namedItem(field.name);
        return [
          field.name,
          input instanceof HTMLInputElement ? input.value : '',
        ];
      }),
    );

    setSubmitting(true);

    try {
      if (flow === 'forgot-password') {
        await requestPasswordReset({
          email: values.email,
        });
        form.reset();
        setConfirmationMessage(
          'If an account exists for that email address, we sent a password reset link. Check your inbox.',
        );
        return;
      }

      if (flow === 'reset-password') {
        if (!resetToken) {
          setSubmissionError(
            'This password reset link is missing or incomplete.',
          );
          setSubmissionErrorLink({
            linkLabel: 'Request a new link',
            href: '/forgot-password',
          });
          return;
        }

        await resetPassword({
          token: resetToken,
          password: values.password,
        });
        router.replace('/sign-in?reset=success');
        return;
      }

      const user =
        flow === 'sign-up'
          ? await signUp({
              name: values.name,
              email: values.email,
              password: values.password,
            })
          : await signIn({
              email: values.email,
              password: values.password,
            });

      authenticate(user);
      router.replace('/');
    } catch (error: unknown) {
      handleSubmissionError(error);
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmissionError(error: unknown) {
    if (error instanceof ApiError && error.code === 'EMAIL_ALREADY_EXISTS') {
      const emailField = fields.find((field) => field.name === 'email');

      if (emailField) {
        setErrors({ [emailField.id]: error.message });
        setInvalidFields(new Set([emailField.id]));
        document.getElementById(emailField.id)?.focus();
        return;
      }
    }

    if (error instanceof ApiError && error.status === 401) {
      setInvalidFields(new Set(fields.map((field) => field.id)));
    }

    if (
      flow === 'reset-password' &&
      error instanceof ApiError &&
      (error.code === 'INVALID_OR_EXPIRED_RESET_TOKEN' || error.status === 400)
    ) {
      setSubmissionError(error.message);
      setSubmissionErrorLink({
        linkLabel: 'Request a new link',
        href: '/forgot-password',
      });
      return;
    }

    setSubmissionError(
      error instanceof Error
        ? error.message
        : 'The request could not be completed.',
    );
  }

  function clearError(fieldId: string) {
    setInvalidFields((current) => {
      if (!current.has(fieldId)) return current;

      const next = new Set(current);
      next.delete(fieldId);
      return next;
    });
    setSubmissionError(undefined);
    setSubmissionErrorLink(undefined);
    setConfirmationMessage(undefined);
    setErrors((current) => {
      if (!current[fieldId]) return current;

      const next = { ...current };
      delete next[fieldId];
      return next;
    });
  }

  const showOAuth = flow === 'sign-in' || flow === 'sign-up';

  return (
    <main className="flex flex-1 items-center py-section">
      <section aria-labelledby="auth-page-title" className="w-full">
        <h1 id="auth-page-title" className="sr-only">
          {title}
        </h1>

        <form className="w-full" noValidate onSubmit={handleSubmission}>
          <SpatialCanvas
            movementBoundary="parent"
            className="mx-auto grid min-h-[32rem] w-full max-w-5xl items-center gap-section px-6 sm:px-10 lg:grid-cols-[minmax(0,28rem)_8rem_minmax(12rem,1fr)] lg:gap-0 lg:px-0"
          >
            <div className="flex min-w-0 flex-col gap-group lg:col-start-1">
              {fields.map((field) => (
                <div key={field.id} className="relative">
                  <SpatialBlock
                    blockId={field.id}
                    elevateOnDrag={false}
                    className="w-full"
                  >
                    <FormField
                      label={field.label}
                      htmlFor={field.id}
                      error={errors[field.id]}
                      errorId={`${field.id}-error`}
                    >
                      {field.type === 'password' ? (
                        <PasswordInput
                          id={field.id}
                          name={field.name}
                          accentSide="right"
                          autoComplete={field.autoComplete}
                          minLength={field.minLength}
                          maxLength={field.maxLength}
                          aria-describedby={
                            errors[field.id] ? `${field.id}-error` : undefined
                          }
                          error={invalidFields.has(field.id)}
                          required
                          showPort={false}
                          onChange={() => clearError(field.id)}
                        />
                      ) : (
                        <Input
                          id={field.id}
                          name={field.name}
                          type={field.type}
                          accentSide="right"
                          autoComplete={field.autoComplete}
                          minLength={field.minLength}
                          maxLength={field.maxLength}
                          aria-describedby={
                            errors[field.id] ? `${field.id}-error` : undefined
                          }
                          error={invalidFields.has(field.id)}
                          required
                          showPort={false}
                          onChange={() => clearError(field.id)}
                        />
                      )}
                    </FormField>
                  </SpatialBlock>

                  {field.helper ? (
                    <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20">
                      <SpatialBlock blockId={`${field.id}-comment`}>
                        <AuthComment {...field.helper} pointerSide="top" />
                      </SpatialBlock>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="flex min-w-0 flex-col items-center gap-3 lg:col-start-3">
              <SpatialBlock blockId="auth-prompt">
                <AuthComment {...prompt} pointerSide="bottom" />
              </SpatialBlock>
              <SpatialBlock blockId={ACTION_BLOCK_ID}>
                <Button
                  type="submit"
                  status={submitting ? 'loading' : 'default'}
                  showPort={false}
                  className="min-h-24 w-full min-w-48 sm:min-h-32"
                  wrapperClassName="w-full sm:w-auto"
                >
                  {actionLabel}
                </Button>
              </SpatialBlock>
              {showOAuth ? (
                <SpatialBlock blockId="auth-oauth">
                  <div
                    className="flex items-center gap-3"
                    aria-label="OAuth authentication"
                  >
                    <Tooltip content="Continue with Google" side="bottom">
                      <IconButton
                        icon={<GoogleIcon />}
                        label="Continue with Google"
                        onClick={() => {
                          window.location.href = getOAuthUrl('google');
                        }}
                      />
                    </Tooltip>
                    <Tooltip content="Continue with GitHub" side="bottom">
                      <IconButton
                        icon={<GithubIcon />}
                        label="Continue with GitHub"
                        onClick={() => {
                          window.location.href = getOAuthUrl('github');
                        }}
                      />
                    </Tooltip>
                  </div>
                </SpatialBlock>
              ) : null}
              {submissionError ? (
                <CommentBubble
                  role="alert"
                  variant="error"
                  pointerSide="top"
                  className="max-w-72 text-center"
                >
                  <p>
                    {submissionError}
                    {submissionErrorLink ? (
                      <>
                        {' '}
                        <Link
                          href={submissionErrorLink.href}
                          className="font-semibold underline underline-offset-2 outline-none hover:opacity-90 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-content"
                        >
                          {submissionErrorLink.linkLabel}
                        </Link>
                      </>
                    ) : null}
                  </p>
                </CommentBubble>
              ) : null}
              {confirmationMessage ? (
                <CommentBubble
                  role="status"
                  variant="success"
                  pointerSide="top"
                  className="max-w-72 text-center"
                >
                  {confirmationMessage}
                </CommentBubble>
              ) : null}
            </div>

            {fields.map((field) => (
              <SpatialConnection
                key={`${field.id}-${ACTION_BLOCK_ID}`}
                from={field.id}
                to={ACTION_BLOCK_ID}
                status={invalidFields.has(field.id) ? 'error' : 'connected'}
              />
            ))}
          </SpatialCanvas>
        </form>
      </section>
    </main>
  );
}

type AuthCommentProps = AuthCommentContent & {
  pointerSide: CommentPointerSide;
  className?: string;
};

export function AuthComment({
  message,
  linkLabel,
  href,
  pointerSide,
  className = '',
}: AuthCommentProps) {
  return (
    <CommentBubble
      pointerSide={pointerSide}
      spatialDragHandle
      className={className}
    >
      <p className="text-center">
        {message}{' '}
        <Link
          href={href}
          className="font-semibold text-accent outline-none hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-accent"
        >
          {linkLabel}
        </Link>
      </p>
    </CommentBubble>
  );
}

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="currentColor"
      className="size-full"
      aria-hidden="true"
    >
      <path d="M 15.003906 3 C 8.3749062 3 3 8.373 3 15 C 3 21.627 8.3749062 27 15.003906 27 C 25.013906 27 27.269078 17.707 26.330078 13 L 25 13 L 22.732422 13 L 15 13 L 15 17 L 22.738281 17 C 21.848702 20.448251 18.725955 23 15 23 C 10.582 23 7 19.418 7 15 C 7 10.582 10.582 7 15 7 C 17.009 7 18.839141 7.74575 20.244141 8.96875 L 23.085938 6.1289062 C 20.951937 4.1849063 18.116906 3 15.003906 3 z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="currentColor"
      className="size-full"
      aria-hidden="true"
    >
      <path d="M15,3C8.373,3,3,8.373,3,15c0,5.623,3.872,10.328,9.092,11.63C12.036,26.468,12,26.28,12,26.047v-2.051 c-0.487,0-1.303,0-1.508,0c-0.821,0-1.551-0.353-1.905-1.009c-0.393-0.729-0.461-1.844-1.435-2.526 c-0.289-0.227-0.069-0.486,0.264-0.451c0.615,0.174,1.125,0.596,1.605,1.222c0.478,0.627,0.703,0.769,1.596,0.769 c0.433,0,1.081-0.025,1.691-0.121c0.328-0.833,0.895-1.6,1.588-1.962c-3.996-0.411-5.903-2.399-5.903-5.098 c0-1.162,0.495-2.286,1.336-3.233C9.053,10.647,8.706,8.73,9.435,8c1.798,0,2.885,1.166,3.146,1.481C13.477,9.174,14.461,9,15.495,9 c1.036,0,2.024,0.174,2.922,0.483C18.675,9.17,19.763,8,21.565,8c0.732,0.731,0.381,2.656,0.102,3.594 c0.836,0.945,1.328,2.066,1.328,3.226c0,2.697-1.904,4.684-5.894,5.097C18.199,20.49,19,22.1,19,23.313v2.734 c0,0.104-0.023,0.179-0.035,0.268C23.641,24.676,27,20.236,27,15C27,8.373,21.627,3,15,3z" />
    </svg>
  );
}
