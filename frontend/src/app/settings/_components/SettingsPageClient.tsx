'use client';

import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Button,
  Card,
  ConfirmationDialog,
  FormField,
  Input,
  PasswordInput,
  TextArea,
  Toast,
} from '@/components';
import type { ToastVariant } from '@/components';
import {
  ApiError,
  deleteAccount,
  getLinkedOAuthAccounts,
  getOAuthUrl,
  updatePassword,
  updateProfile,
} from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import type {
  AuthUser,
  LinkedOAuthAccount,
  OAuthProvider,
} from '@/features/auth/types';
import { UserAvatar } from '@/features/auth/UserAvatar';

type ToastMessage = Readonly<{
  id: number;
  title: string;
  description: string;
  variant: ToastVariant;
}>;

const OAUTH_PROVIDERS: ReadonlyArray<{
  provider: OAuthProvider;
  label: string;
  description: string;
}> = [
  {
    provider: 'google',
    label: 'Google',
    description: 'Sign in quickly with your Google account.',
  },
  {
    provider: 'github',
    label: 'GitHub',
    description: 'Sign in with your GitHub developer profile.',
  },
];

export function SettingsPageClient() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/sign-in');
    }
  }, [loading, router, user]);

  if (loading || !user) {
    return (
      <main
        aria-busy="true"
        aria-label="Loading account settings"
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-layout px-6 py-12 sm:px-8 sm:py-16"
      >
        <div className="h-28 rounded-control bg-surface shadow-block" />
        <div className="h-80 rounded-control bg-surface shadow-block" />
        <div className="h-64 rounded-control bg-surface shadow-block" />
      </main>
    );
  }

  return <AuthenticatedSettingsContent key={user.id} user={user} />;
}

function AuthenticatedSettingsContent({
  user,
}: Readonly<{
  user: AuthUser;
}>) {
  const router = useRouter();
  const { authenticate, clearSession } = useAuth();

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '');
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>(
    {},
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>(
    {},
  );
  const [savingPassword, setSavingPassword] = useState(false);

  const [oauthAccounts, setOauthAccounts] = useState<
    readonly LinkedOAuthAccount[]
  >([]);
  const [loadingOAuth, setLoadingOAuth] = useState(true);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedProvider = params.get('oauth_linked');
    const oauthError = params.get('oauth_error');

    if (!linkedProvider && !oauthError) {
      return;
    }

    window.history.replaceState(null, '', '/settings');

    queueMicrotask(() => {
      if (linkedProvider === 'google' || linkedProvider === 'github') {
        const label = linkedProvider === 'google' ? 'Google' : 'GitHub';
        showToast(
          'success',
          `${label} connected`,
          `Your ${label} account is now linked to your Nebula profile.`,
        );
      } else if (oauthError) {
        showToast('error', 'Could not connect account', oauthError);
      }
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void getLinkedOAuthAccounts(controller.signal)
      .then((accounts) => {
        setOauthAccounts(accounts);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setOauthAccounts([]);
      })
      .finally(() => {
        setLoadingOAuth(false);
      });

    return () => controller.abort();
  }, []);

  function showToast(
    variant: ToastVariant,
    title: string,
    description: string,
  ) {
    setToast({
      id: Date.now(),
      variant,
      title,
      description,
    });
  }

  function clearProfileError(fieldId: string) {
    setProfileErrors((current) => {
      if (!current[fieldId]) return current;
      const next = { ...current };
      delete next[fieldId];
      return next;
    });
  }

  function clearPasswordError(fieldId: string) {
    setPasswordErrors((current) => {
      if (!current[fieldId]) return current;
      const next = { ...current };
      delete next[fieldId];
      return next;
    });
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedBio = bio.trim();
    const trimmedAvatar = avatarUrl.trim();

    if (trimmedName.length < 2) {
      nextErrors['settings-name'] =
        'Display name must contain at least 2 characters.';
    } else if (trimmedName.length > 50) {
      nextErrors['settings-name'] =
        'Display name must not exceed 50 characters.';
    }

    if (trimmedBio.length > 500) {
      nextErrors['settings-bio'] = 'Bio must not exceed 500 characters.';
    }

    if (trimmedAvatar.length > 0 && !isValidHttpUrl(trimmedAvatar)) {
      nextErrors['settings-avatar-url'] =
        'Enter a valid http:// or https:// image URL.';
    }

    setProfileErrors(nextErrors);
    const firstInvalidId = [
      'settings-name',
      'settings-avatar-url',
      'settings-bio',
    ].find((id) => nextErrors[id]);
    if (firstInvalidId) {
      requestAnimationFrame(() => {
        document.getElementById(firstInvalidId)?.focus();
      });
      return;
    }

    setSavingProfile(true);

    try {
      const updatedUser = await updateProfile({
        name: trimmedName,
        bio: trimmedBio.length > 0 ? trimmedBio : null,
        avatarUrl: trimmedAvatar.length > 0 ? trimmedAvatar : null,
      });

      authenticate(updatedUser);
      setName(updatedUser.name);
      setBio(updatedUser.bio ?? '');
      setAvatarUrl(updatedUser.avatarUrl ?? '');
      showToast(
        'success',
        'Profile updated',
        'Your profile changes have been saved.',
      );
    } catch (error: unknown) {
      showToast(
        'error',
        'Could not update profile',
        error instanceof Error
          ? error.message
          : 'The request could not be completed.',
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};

    if (user.hasPassword && !currentPassword) {
      nextErrors['settings-current-password'] = 'Current password is required.';
    }

    if (!newPassword) {
      nextErrors['settings-new-password'] = 'New password is required.';
    } else if (newPassword.length < 12) {
      nextErrors['settings-new-password'] =
        'New password must contain at least 12 characters.';
    } else if (user.hasPassword && currentPassword === newPassword) {
      nextErrors['settings-new-password'] =
        'Your new password must be different from your current password.';
    }

    if (!confirmPassword) {
      nextErrors['settings-confirm-password'] = 'Confirm password is required.';
    } else if (confirmPassword !== newPassword) {
      nextErrors['settings-confirm-password'] = 'Passwords do not match.';
    }

    setPasswordErrors(nextErrors);
    const firstInvalidId = [
      'settings-current-password',
      'settings-new-password',
      'settings-confirm-password',
    ].find((id) => nextErrors[id]);

    if (firstInvalidId) {
      requestAnimationFrame(() => {
        document.getElementById(firstInvalidId)?.focus();
      });
      return;
    }

    setSavingPassword(true);

    try {
      await updatePassword({
        ...(user.hasPassword ? { currentPassword } : {}),
        newPassword,
      });

      if (!user.hasPassword) {
        authenticate({
          ...user,
          hasPassword: true,
        });
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(
        'success',
        'Password updated',
        'Your account password has been updated.',
      );
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        (error.code === 'INVALID_CURRENT_PASSWORD' ||
          error.code === 'CURRENT_PASSWORD_REQUIRED')
      ) {
        setPasswordErrors({
          'settings-current-password': error.message,
        });
        requestAnimationFrame(() => {
          document.getElementById('settings-current-password')?.focus();
        });
        return;
      }

      if (error instanceof ApiError && error.code === 'PASSWORD_UNCHANGED') {
        setPasswordErrors({
          'settings-new-password': error.message,
        });
        requestAnimationFrame(() => {
          document.getElementById('settings-new-password')?.focus();
        });
        return;
      }

      showToast(
        'error',
        'Could not update password',
        error instanceof Error
          ? error.message
          : 'The request could not be completed.',
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    setDeletingAccount(true);

    try {
      await deleteAccount();
      clearSession();
      router.replace('/');
    } catch (error: unknown) {
      setDeletingAccount(false);
      showToast(
        'error',
        'Could not delete account',
        error instanceof Error
          ? error.message
          : 'The request could not be completed.',
      );
    }
  }

  const linkedByProvider = new Map(
    oauthAccounts.map((account) => [account.provider, account]),
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-layout px-6 py-12 sm:px-8 sm:py-16">
      <section
        aria-labelledby="settings-page-title"
        className="flex flex-col gap-4 rounded-control bg-surface p-6 shadow-block sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <div className="flex items-center gap-4">
          <UserAvatar
            name={name.trim() || user.name}
            avatarUrl={avatarUrl}
            size="lg"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
              Account settings
            </p>
            <h1
              id="settings-page-title"
              className="mt-1 truncate text-2xl font-bold text-content sm:text-3xl"
            >
              {user.name}
            </h1>
            <p className="truncate text-sm font-medium text-content-secondary">
              {user.email} • Joined {formatJoinDate(user.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <Card
        header={
          <span className="inline-flex items-center gap-2.5">
            <UserRound aria-hidden="true" className="size-5 text-accent" />
            <span>Public profile</span>
          </span>
        }
      >
        <form
          noValidate
          onSubmit={handleProfileSubmit}
          className="flex flex-col gap-group p-2 sm:p-4"
        >
          <div className="grid gap-group sm:grid-cols-2">
            <FormField
              label="Display name"
              htmlFor="settings-name"
              error={profileErrors['settings-name']}
              errorId="settings-name-error"
            >
              <Input
                id="settings-name"
                name="name"
                value={name}
                maxLength={50}
                autoComplete="name"
                showPort={false}
                error={Boolean(profileErrors['settings-name'])}
                aria-describedby={
                  profileErrors['settings-name']
                    ? 'settings-name-error'
                    : undefined
                }
                onChange={(event) => {
                  setName(event.target.value);
                  clearProfileError('settings-name');
                }}
              />
            </FormField>

            <FormField label="Email address" htmlFor="settings-email">
              <Input
                id="settings-email"
                name="email"
                type="email"
                value={user.email}
                disabled
                showPort={false}
              />
            </FormField>
          </div>

          <FormField
            label="Avatar URL"
            htmlFor="settings-avatar-url"
            error={profileErrors['settings-avatar-url']}
            errorId="settings-avatar-url-error"
          >
            <Input
              id="settings-avatar-url"
              name="avatarUrl"
              type="url"
              value={avatarUrl}
              maxLength={2048}
              placeholder="https://avatars.githubusercontent.com/u/..."
              showPort={false}
              error={Boolean(profileErrors['settings-avatar-url'])}
              aria-describedby={
                profileErrors['settings-avatar-url']
                  ? 'settings-avatar-url-error'
                  : undefined
              }
              onChange={(event) => {
                setAvatarUrl(event.target.value);
                clearProfileError('settings-avatar-url');
              }}
            />
          </FormField>

          <div>
            <FormField
              label="Bio"
              htmlFor="settings-bio"
              error={profileErrors['settings-bio']}
              errorId="settings-bio-error"
            >
              <TextArea
                id="settings-bio"
                name="bio"
                value={bio}
                maxLength={500}
                placeholder="Tell the Nebula community about the C++ modules and nodal tools you build."
                error={Boolean(profileErrors['settings-bio'])}
                aria-describedby={
                  profileErrors['settings-bio']
                    ? 'settings-bio-error'
                    : 'settings-bio-counter'
                }
                onChange={(event) => {
                  setBio(event.target.value);
                  clearProfileError('settings-bio');
                }}
              />
            </FormField>
            <p
              id="settings-bio-counter"
              className="mt-2 text-right text-xs font-medium text-content-muted"
            >
              {bio.length} / 500 characters
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              showPort={false}
              status={savingProfile ? 'loading' : 'default'}
              className="bg-surface-raised"
            >
              Save profile
            </Button>
          </div>
        </form>
      </Card>

      <Card
        header={
          <span className="inline-flex items-center gap-2.5">
            <KeyRound aria-hidden="true" className="size-5 text-accent" />
            <span>
              {user.hasPassword ? 'Change password' : 'Set a password'}
            </span>
          </span>
        }
      >
        <form
          noValidate
          onSubmit={handlePasswordSubmit}
          className="flex flex-col gap-group p-2 sm:p-4"
        >
          <p className="text-sm leading-6 text-content-secondary">
            {user.hasPassword
              ? 'Enter your current password to choose a new password (minimum 12 characters).'
              : 'Your account currently signs in through an OAuth provider. Set a password if you also want to sign in with your email address.'}
          </p>

          {user.hasPassword ? (
            <FormField
              label="Current password"
              htmlFor="settings-current-password"
              error={passwordErrors['settings-current-password']}
              errorId="settings-current-password-error"
            >
              <PasswordInput
                id="settings-current-password"
                name="currentPassword"
                value={currentPassword}
                maxLength={128}
                autoComplete="current-password"
                showPort={false}
                error={Boolean(passwordErrors['settings-current-password'])}
                aria-describedby={
                  passwordErrors['settings-current-password']
                    ? 'settings-current-password-error'
                    : undefined
                }
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  clearPasswordError('settings-current-password');
                }}
              />
            </FormField>
          ) : null}

          <div className="grid gap-group sm:grid-cols-2">
            <FormField
              label="New password"
              htmlFor="settings-new-password"
              error={passwordErrors['settings-new-password']}
              errorId="settings-new-password-error"
            >
              <PasswordInput
                id="settings-new-password"
                name="newPassword"
                value={newPassword}
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                showPort={false}
                error={Boolean(passwordErrors['settings-new-password'])}
                aria-describedby={
                  passwordErrors['settings-new-password']
                    ? 'settings-new-password-error'
                    : undefined
                }
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  clearPasswordError('settings-new-password');
                }}
              />
            </FormField>

            <FormField
              label="Confirm password"
              htmlFor="settings-confirm-password"
              error={passwordErrors['settings-confirm-password']}
              errorId="settings-confirm-password-error"
            >
              <PasswordInput
                id="settings-confirm-password"
                name="confirmPassword"
                value={confirmPassword}
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                showPort={false}
                error={Boolean(passwordErrors['settings-confirm-password'])}
                aria-describedby={
                  passwordErrors['settings-confirm-password']
                    ? 'settings-confirm-password-error'
                    : undefined
                }
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearPasswordError('settings-confirm-password');
                }}
              />
            </FormField>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              showPort={false}
              status={savingPassword ? 'loading' : 'default'}
              className="bg-surface-raised"
            >
              {user.hasPassword ? 'Update password' : 'Set password'}
            </Button>
          </div>
        </form>
      </Card>

      <Card header="Connected accounts">
        <div className="flex flex-col gap-4 p-2 sm:p-4">
          <p className="text-sm leading-6 text-content-secondary">
            External identity providers linked to{' '}
            <span className="font-semibold text-content">{user.email}</span>.
          </p>

          <ul className="grid gap-4 sm:grid-cols-2">
            {OAUTH_PROVIDERS.map((item) => {
              const linked = linkedByProvider.get(item.provider);

              return (
                <li
                  key={item.provider}
                  className="flex flex-col justify-between gap-4 rounded-control bg-surface-raised p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-content"
                      >
                        {item.provider === 'google' ? (
                          <GoogleIcon />
                        ) : (
                          <GithubIcon />
                        )}
                      </span>
                      <div>
                        <p className="font-bold text-content">{item.label}</p>
                        <p className="text-xs text-content-muted">
                          {linked
                            ? `Connected on ${formatJoinDate(linked.connectedAt)}`
                            : item.description}
                        </p>
                      </div>
                    </div>

                    {loadingOAuth ? (
                      <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-content-muted">
                        Checking...
                      </span>
                    ) : linked ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-bold text-content">
                        <CheckCircle2 aria-hidden="true" className="size-3.5" />
                        <span>Connected</span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-content-secondary">
                        Not connected
                      </span>
                    )}
                  </div>

                  {!loadingOAuth && !linked ? (
                    <a
                      href={getOAuthUrl(item.provider, 'link')}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-surface px-4 py-2 text-sm font-semibold text-content outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span>Connect {item.label}</span>
                      <ExternalLink aria-hidden="true" className="size-4" />
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </Card>

      <Card
        className="ring-1 ring-danger/40"
        header={
          <span className="inline-flex items-center gap-2.5 text-content">
            <Trash2 aria-hidden="true" className="size-5 text-danger" />
            <span>Danger zone</span>
          </span>
        }
      >
        <div className="flex flex-col justify-between gap-4 p-2 sm:flex-row sm:items-center sm:p-4">
          <div className="max-w-xl">
            <h2 className="font-bold text-content">Delete your account</h2>
            <p className="mt-1 text-sm leading-6 text-content-secondary">
              Permanently remove your Nebula account, profile details, and
              linked sign-in methods. This action cannot be undone.
            </p>
          </div>

          <ConfirmationDialog
            title="Delete your Nebula account?"
            description="Your account, profile information, and linked authentication methods will be permanently deleted. This action cannot be undone."
            confirmLabel="Delete account"
            cancelLabel="Keep account"
            confirmVariant="danger"
            onConfirm={() => void handleDeleteAccount()}
            trigger={
              <Button
                showPort={false}
                status={deletingAccount ? 'loading' : 'error'}
                className="bg-surface-raised hover:border-danger hover:bg-danger focus-visible:border-danger focus-visible:bg-danger"
              >
                Delete account
              </Button>
            }
          />
        </div>
      </Card>

      {toast ? (
        <Toast
          key={toast.id}
          open={true}
          variant={toast.variant}
          title={toast.title}
          onOpenChange={(open) => {
            if (!open) {
              setToast(null);
            }
          }}
        >
          {toast.description}
        </Toast>
      ) : null}
    </main>
  );
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatJoinDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'recently';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="currentColor"
      className="size-5"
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
      className="size-5"
      aria-hidden="true"
    >
      <path d="M15,3C8.373,3,3,8.373,3,15c0,5.623,3.872,10.328,9.092,11.63C12.036,26.468,12,26.28,12,26.047v-2.051 c-0.487,0-1.303,0-1.508,0c-0.821,0-1.551-0.353-1.905-1.009c-0.393-0.729-0.461-1.844-1.435-2.526 c-0.289-0.227-0.069-0.486,0.264-0.451c0.615,0.174,1.125,0.596,1.605,1.222c0.478,0.627,0.703,0.769,1.596,0.769 c0.433,0,1.081-0.025,1.691-0.121c0.328-0.833,0.895-1.6,1.588-1.962c-3.996-0.411-5.903-2.399-5.903-5.098 c0-1.162,0.495-2.286,1.336-3.233C9.053,10.647,8.706,8.73,9.435,8c1.798,0,2.885,1.166,3.146,1.481C13.477,9.174,14.461,9,15.495,9 c1.036,0,2.024,0.174,2.922,0.483C18.675,9.17,19.763,8,21.565,8c0.732,0.731,0.381,2.656,0.102,3.594 c0.836,0.945,1.328,2.066,1.328,3.226c0,2.697-1.904,4.684-5.894,5.097C18.199,20.49,19,22.1,19,23.313v2.734 c0,0.104-0.023,0.179-0.035,0.268C23.641,24.676,27,20.236,27,15C27,8.373,21.627,3,15,3z" />
    </svg>
  );
}
