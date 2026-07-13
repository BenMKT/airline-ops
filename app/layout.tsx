import type { Metadata } from 'next';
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
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <Providers mockSession={mockSession}>{children}</Providers>
      </body>
    </html>
  );
}
