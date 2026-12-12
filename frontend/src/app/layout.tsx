import type { Metadata } from 'next';
import { Geist, Noto_Traditional_Nushu } from 'next/font/google';
import { SiteFooter } from './_components/SiteFooter';
import { SiteHeader } from './_components/SiteHeader';
import { SpatialProvider } from '@/components/spatial/SpatialProvider';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/features/auth/AuthProvider';
import '../styles/globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const notoTraditionalNushu = Noto_Traditional_Nushu({
  variable: '--font-noto-traditional-nushu',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Nebula - Visual C++ development',
    template: '%s | Nebula',
  },
  description:
    'Nebula is a visual, high-performance, community-driven C++ editor.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${notoTraditionalNushu.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <AuthProvider>
            <SiteHeader />
            <SpatialProvider>{children}</SpatialProvider>
            <SiteFooter />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
