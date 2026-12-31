'use client';

import { useState } from 'react';

export type UserAvatarProps = Readonly<{
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}>;

const sizeClasses = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-16 text-xl',
} as const;

export function UserAvatar({
  name,
  avatarUrl,
  size = 'sm',
  className = '',
}: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const trimmedUrl = avatarUrl?.trim() ?? '';
  const showImage =
    trimmedUrl.length > 0 &&
    (trimmedUrl.startsWith('https://') || trimmedUrl.startsWith('http://')) &&
    failedUrl !== trimmedUrl;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-bold uppercase text-content select-none ${sizeClasses[size]} ${className}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- User-supplied avatar URLs can point to arbitrary external hosts.
        <img
          src={trimmedUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setFailedUrl(trimmedUrl)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </span>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}
