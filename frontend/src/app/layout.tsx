import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'CloudVault AI - Intelligent Cloud Storage',
    template: '%s | CloudVault AI',
  },
  description:
    'A modern AI-powered Cloud Storage Platform that helps users securely store, organize, search, preview, and manage all their digital files.',
  keywords: [
    'cloud storage',
    'AI storage',
    'file management',
    'cloud backup',
    'secure storage',
    'file sharing',
    'AI search',
  ],
  authors: [{ name: 'Alaashamel' }],
  creator: 'Alaashamel',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://cloudvault-ai.vercel.app',
    title: 'CloudVault AI - Intelligent Cloud Storage',
    description:
      'A modern AI-powered Cloud Storage Platform that helps users securely store, organize, search, preview, and manage all their digital files.',
    siteName: 'CloudVault AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CloudVault AI - Intelligent Cloud Storage',
    description:
      'A modern AI-powered Cloud Storage Platform that helps users securely store, organize, search, preview, and manage all their digital files.',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          themes={[
            'dark',
            'light',
            'theme-amoled',
            'theme-cyberpunk',
            'theme-glass',
            'theme-ocean',
            'theme-forest',
            'theme-purple',
            'theme-minimal',
          ]}
        >
          <QueryProvider>
            {children}
            <Toaster
              position="bottom-right"
              expand={true}
              richColors
              closeButton
              toastOptions={{
                style: {
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  color: 'hsl(var(--foreground))',
                },
              }}
            />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

