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

      // Full navigation ensures session cookie is set before proxy runs
      window.location.href = callbackUrl;
    } catch {
      setError('Sign in failed. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-ug-black text-white flex-col justify-between p-12">
        <div>
          <Link
            href="/"
            className="flex h-14 w-14 items-center justify-center rounded-lg bg-ug-yellow text-ug-black font-display text-3xl mb-8"
          >
            UR
          </Link>
          <h1 className="font-display text-6xl leading-tight mb-4">
            GROUND
            <br />
            <span className="text-ug-yellow">OPERATIONS</span>
          </h1>
          <p className="text-white/70 text-lg max-w-md">
            Real-time station visibility, delay intelligence, and AI-powered ops
            for Uganda Airlines.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="h-2 flex-1 bg-ug-yellow rounded" />
          <div className="h-2 flex-1 bg-ug-red rounded" />
          <div className="h-2 flex-1 bg-white rounded" />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-8 bg-ug-gray/30">
        <Card className="w-full max-w-md border-2">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-ug-yellow">
              <Plane className="h-6 w-6 text-ug-black" />
            </div>
            <CardTitle>Staff Sign In</CardTitle>
            <CardDescription>
              Uganda Airlines Ground Operations Portal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
                />
              </div>
              {error && (
                <p className="text-sm text-ug-red font-medium">{error}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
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

                <div className="grid grid-cols-2 gap-3">
                  {oauth.google && (
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => signIn('google', { callbackUrl })}
                    >
                      Google
                    </Button>
                  )}
                  {oauth.microsoft && (
                    <Button
                      variant="outline"
                      type="button"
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

            <p className="text-xs text-center text-muted-foreground pt-2">
              Demo: manager@ugops.local / demo1234
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
