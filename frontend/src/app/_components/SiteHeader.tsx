'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button, LinkButton } from '@/components';
import { useAuth } from '@/features/auth/AuthProvider';

export type SiteHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  navigation?: ReactNode;
  actions?: ReactNode;
};

export function SiteHeader({
  navigation,
  actions,
  className = '',
  ...props
}: SiteHeaderProps) {
  const { user, loading, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header
      {...props}
      className={`relative z-50 bg-surface shadow-block ${className}`}
    >
      <nav
        aria-label="Primary navigation"
        className="nebula-control flex min-h-20 items-center gap-control-x px-control-x py-3 sm:px-8"
      >
        <Link
          href="/"
          aria-label="Nebula home"
          className="flex shrink-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Image src="/logo.png" alt="" width={44} height={44} priority />
          <span className="nebula-brand text-2xl font-medium tracking-[0.06em] text-content sm:text-3xl">
            NEBULA
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3 sm:gap-4">
          {navigation ? (
            <div className="flex items-center gap-3 sm:gap-4">{navigation}</div>
          ) : null}
          <div className="flex items-center gap-3 sm:gap-4">
            {actions === undefined ? (
              loading ? null : user ? (
                <>
                  <span className="hidden font-medium text-content-secondary sm:inline">
                    {user.name}
                  </span>
                  <Button
                    showPort={false}
                    status={signingOut ? 'loading' : 'default'}
                    onClick={() => void handleSignOut()}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <LinkButton href="/sign-in" showPort={false}>
                  Sign in
                </LinkButton>
              )
            ) : (
              actions
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
