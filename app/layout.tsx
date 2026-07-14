import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { Providers } from '@/components/providers';
import { USE_MOCK_DB } from '@/lib/data/repository';
import { getMockSession } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'UR GOMS',
  description: 'Uganda Airlines Ground Operations Management System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mockSession = USE_MOCK_DB ? getMockSession() : undefined;

  return (
    <html lang="en" className="h-full" style={{ colorScheme: "light" }}>
      <body className="min-h-full flex flex-col antialiased overflow-x-hidden">
        <Providers mockSession={mockSession}>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
