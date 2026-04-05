import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { AuthProvider } from '@/components/auth/auth-provider';

export const metadata: Metadata = {
  title: {
    default: 'EstateOS — Digital Estate & Community Management',
    template: '%s | EstateOS',
  },
  description: 'The all-in-one digital estate and community management platform by Vicson Digitals Limited.',
  keywords: ['estate management', 'property management', 'community management', 'Nigeria', 'SaaS'],
  authors: [{ name: 'Vicson Digitals Limited' }],
  creator: 'Vicson Digitals Limited',
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: 'EstateOS',
    description: 'Digital Estate & Community Management Platform',
    type: 'website',
    locale: 'en_NG',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="h-full antialiased" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
