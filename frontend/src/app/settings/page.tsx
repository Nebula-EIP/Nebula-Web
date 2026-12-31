import type { Metadata } from 'next';
import { SettingsPageClient } from './_components/SettingsPageClient';

export const metadata: Metadata = {
  title: 'Account settings',
  description:
    'Manage your Nebula profile, password, connected OAuth accounts, and account preferences.',
};

export default function SettingsPage() {
  return <SettingsPageClient />;
}
