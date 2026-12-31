'use client';

import { ChevronDown, LogOut, Menu, Settings, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
} from 'react';
import { IconButton, LinkButton } from '@/components';
import { useAuth } from '@/features/auth/AuthProvider';
import { UserAvatar } from '@/features/auth/UserAvatar';

export type SiteHeaderProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  navigation?: ReactNode;
  actions?: ReactNode;
};

const PRIMARY_NAV_ITEMS = [
  { label: 'Download', href: '/download' },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Forum', href: '/forum' },
] as const;

export function SiteHeader({
  navigation,
  actions,
  className = '',
  ...props
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userMenuContainerRef = useRef<HTMLDivElement>(null);
  const userMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const userMenuPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;

    function handleOutsidePointerDown(event: PointerEvent) {
      if (
        userMenuContainerRef.current &&
        event.target instanceof Node &&
        !userMenuContainerRef.current.contains(event.target)
      ) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen]);

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await signOut();
      setUserMenuOpen(false);
      setMobileMenuOpen(false);
      if (pathname === '/settings' || pathname.startsWith('/settings/')) {
        router.replace('/sign-in');
      }
    } finally {
      setSigningOut(false);
    }
  }

  function focusMenuItem(index: number) {
    const items =
      userMenuPanelRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [];
    if (items.length === 0) return;

    const normalized = ((index % items.length) + items.length) % items.length;
    items[normalized]?.focus();
  }

  function handleTriggerKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setUserMenuOpen(true);
      requestAnimationFrame(() => focusMenuItem(0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setUserMenuOpen(true);
      requestAnimationFrame(() => focusMenuItem(-1));
    } else if (event.key === 'Escape' && userMenuOpen) {
      event.preventDefault();
      setUserMenuOpen(false);
    }
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const items = Array.from(
      userMenuPanelRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled])',
      ) ?? [],
    );

    if (event.key === 'Escape') {
      event.preventDefault();
      setUserMenuOpen(false);
      userMenuTriggerRef.current?.focus();
      return;
    }

    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItem(currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem(currentIndex <= 0 ? items.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusMenuItem(items.length - 1);
    } else if (event.key === 'Tab') {
      setUserMenuOpen(false);
    }
  }

  function isActiveRoute(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const useDefaultNavigation = navigation === undefined;
  const useDefaultActions = actions === undefined;

  return (
    <header
      {...props}
      className={`relative z-50 bg-surface shadow-block ${className}`}
    >
      <nav
        aria-label="Primary navigation"
        className="nebula-control mx-auto flex min-h-20 w-full max-w-7xl items-center gap-control-x px-control-x py-3 sm:px-8"
      >
        <Link
          href="/"
          aria-label="Nebula home"
          onClick={() => {
            setMobileMenuOpen(false);
            setUserMenuOpen(false);
          }}
          className="flex shrink-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Image src="/logo.png" alt="" width={44} height={44} priority />
          <span className="nebula-brand text-2xl font-medium tracking-[0.06em] text-content sm:text-3xl">
            NEBULA
          </span>
        </Link>

        {useDefaultNavigation ? (
          <ul className="ml-6 hidden items-center gap-1 md:flex">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isActiveRoute(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-control px-4 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? 'bg-surface-raised text-content'
                        : 'text-content-secondary hover:bg-surface-raised hover:text-content'
                    }`}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-accent"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : navigation ? (
          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            {navigation}
          </div>
        ) : null}

        <div
          className={`${useDefaultNavigation ? 'ml-auto' : ''} flex items-center gap-3 sm:gap-4`}
        >
          {useDefaultActions ? (
            <>
              <div className="hidden items-center gap-3 md:flex">
                {loading ? (
                  <div
                    aria-hidden="true"
                    className="h-control w-32 rounded-control bg-surface-raised"
                  />
                ) : user ? (
                  <div ref={userMenuContainerRef} className="relative">
                    <button
                      ref={userMenuTriggerRef}
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={userMenuOpen}
                      aria-controls="site-user-menu"
                      onClick={() => setUserMenuOpen((current) => !current)}
                      onKeyDown={handleTriggerKeyDown}
                      className={`nebula-control flex min-h-control items-center gap-3 rounded-control border-2 bg-surface-raised px-3 py-1.5 text-sm font-semibold text-content shadow-block outline-none transition-colors focus-visible:border-accent ${
                        userMenuOpen
                          ? 'border-accent'
                          : 'border-transparent hover:border-accent'
                      }`}
                    >
                      <UserAvatar
                        name={user.name}
                        avatarUrl={user.avatarUrl}
                        size="sm"
                      />
                      <span className="max-w-36 truncate">{user.name}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 text-content-secondary transition-transform duration-150 ${
                          userMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {userMenuOpen ? (
                      <div
                        ref={userMenuPanelRef}
                        id="site-user-menu"
                        role="menu"
                        aria-label="Account menu"
                        onKeyDown={handleMenuKeyDown}
                        className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 overflow-hidden rounded-control bg-surface shadow-drag ring-1 ring-white/10"
                      >
                        <div className="border-b border-white/10 bg-surface-raised px-4 py-3">
                          <p className="truncate text-sm font-bold text-content">
                            {user.name}
                          </p>
                          <p className="truncate text-xs font-medium text-content-muted">
                            {user.email}
                          </p>
                        </div>

                        <div className="flex flex-col p-2">
                          <Link
                            href="/settings"
                            role="menuitem"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-content outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
                          >
                            <Settings
                              aria-hidden="true"
                              className="size-4 shrink-0"
                            />
                            <span>Account settings</span>
                          </Link>

                          <button
                            type="button"
                            role="menuitem"
                            disabled={signingOut}
                            onClick={() => void handleSignOut()}
                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-content outline-none transition-colors hover:bg-danger focus-visible:bg-danger disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <LogOut
                              aria-hidden="true"
                              className="size-4 shrink-0"
                            />
                            <span>
                              {signingOut ? 'Signing out...' : 'Sign out'}
                            </span>
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <LinkButton href="/sign-in" showPort={false}>
                    Sign in
                  </LinkButton>
                )}
              </div>

              {useDefaultNavigation ? (
                <div className="md:hidden">
                  <IconButton
                    icon={mobileMenuOpen ? <X /> : <Menu />}
                    label={
                      mobileMenuOpen
                        ? 'Close navigation menu'
                        : 'Open navigation menu'
                    }
                    pressed={mobileMenuOpen}
                    aria-expanded={mobileMenuOpen}
                    aria-controls="site-mobile-nav"
                    onClick={() => setMobileMenuOpen((current) => !current)}
                  />
                </div>
              ) : null}
            </>
          ) : (
            actions
          )}
        </div>
      </nav>

      {useDefaultNavigation && useDefaultActions && mobileMenuOpen ? (
        <div
          id="site-mobile-nav"
          className="nebula-control border-t border-white/10 bg-surface px-control-x pb-6 pt-4 shadow-block md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isActiveRoute(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center gap-3 rounded-control px-4 py-2.5 font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? 'bg-surface-raised text-content'
                        : 'text-content-secondary hover:bg-surface-raised hover:text-content'
                    }`}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-accent"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-white/10 pt-4">
            {loading ? null : user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 rounded-control bg-surface-raised px-4 py-3">
                  <UserAvatar
                    name={user.name}
                    avatarUrl={user.avatarUrl}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-content">
                      {user.name}
                    </p>
                    <p className="truncate text-xs font-medium text-content-muted">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-11 items-center gap-3 rounded-control px-4 py-2.5 font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                    isActiveRoute('/settings')
                      ? 'bg-accent text-content'
                      : 'text-content hover:bg-surface-raised'
                  }`}
                >
                  <Settings aria-hidden="true" className="size-5 shrink-0" />
                  <span>Account settings</span>
                </Link>

                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  className="flex min-h-11 items-center gap-3 rounded-control px-4 py-2.5 text-left font-semibold text-content outline-none transition-colors hover:bg-danger focus-visible:ring-2 focus-visible:ring-danger disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut aria-hidden="true" className="size-5 shrink-0" />
                  <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <LinkButton
                  href="/sign-in"
                  showPort={false}
                  wrapperClassName="w-full"
                  className="w-full"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign in
                </LinkButton>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
