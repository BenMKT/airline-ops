'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Plane } from 'lucide-react';

type LoginPageProps = {
  oauth: { google: boolean; microsoft: boolean };
};

export default function LoginPage({ oauth }: LoginPageProps) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setError('Invalid email or password');
        setLoading(false);
        return;
      }

      window.location.href = callbackUrl;
    } catch {
      setError('Sign in failed. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-svh flex flex-col lg:flex-row">
      <div className="relative lg:w-1/2 ops-ink text-white flex flex-col justify-between p-6 sm:p-10 lg:p-12 min-h-[40svh] lg:min-h-svh overflow-hidden">
        <div className="absolute inset-0 ops-grid opacity-30 pointer-events-none" />
        <div
          className="pointer-events-none absolute -right-8 top-1/3 h-64 w-24 rotate-12 bg-linear-to-b from-signal/40 via-alert/30 to-transparent blur-xl"
          aria-hidden
        />
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-lg bg-signal text-signal-fg font-display text-2xl sm:text-3xl mb-6 sm:mb-8"
          >
            UR
          </Link>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight mb-3 sm:mb-4 animate-fade-up">
            GROUND
            <br />
            <span className="text-signal">OPERATIONS</span>
          </h1>
          <p className="text-white/65 text-base sm:text-lg max-w-md animate-fade-up-delay-1">
            Real-time station visibility, delay intelligence, and AI-powered ops
            for Uganda Airlines.
          </p>
          <p className="mt-6 text-xs sm:text-sm text-signal/90 flex items-center gap-2 animate-fade-up-delay-2">
            <span className="h-2 w-2 rounded-full bg-signal pulse-live" />
            Station systems online
          </p>
        </div>
        <div className="relative z-10 flex gap-2 sm:gap-3 mt-8 lg:mt-0">
          <div className="h-1.5 sm:h-2 flex-1 bg-signal rounded-full" />
          <div className="h-1.5 sm:h-2 flex-1 bg-alert rounded-full" />
          <div className="h-1.5 sm:h-2 flex-1 bg-white/80 rounded-full" />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-4 sm:p-8 ops-canvas">
        <Card className="w-full max-w-md border shadow-md animate-fade-up">
          <CardHeader className="text-center px-4 sm:px-6">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-signal">
              <Plane className="h-6 w-6 text-signal-fg" />
            </div>
            <CardTitle>Staff Sign In</CardTitle>
            <CardDescription>
              Uganda Airlines Ground Operations Portal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-4 sm:px-6">
            <form onSubmit={handleCredentials} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="manager@ugops.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-11"
                />
              </div>
              {error && (
                <p className="text-sm text-alert font-medium">{error}</p>
              )}
              <Button type="submit" className="w-full h-11 active:scale-[0.98] transition-transform" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            {(oauth.google || oauth.microsoft) && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
                  {oauth.google && (
                    <Button
                      variant="outline"
                      type="button"
                      className="h-11"
                      onClick={() => signIn('google', { callbackUrl })}
                    >
                      Google
                    </Button>
                  )}
                  {oauth.microsoft && (
                    <Button
                      variant="outline"
                      type="button"
                      className="h-11"
                      onClick={() =>
                        signIn('microsoft-entra-id', { callbackUrl })
                      }
                    >
                      Microsoft
                    </Button>
                  )}
                </div>
              </>
            )}

            <p className="text-xs text-center text-muted-foreground pt-2 break-all">
              Demo: manager@ugops.local / demo1234
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
