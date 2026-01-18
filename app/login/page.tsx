'use client';

import React from "react"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { authApi } from '@/lib/api';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login(email, password);
      if (response.token) {
        router.push('/protected/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    await handleSubmit(new Event('submit') as any);
    setEmail('demo@tipsitickest.com');
    setPassword('demo123456');
    
    try {
      const response = await authApi.login('demo@tipsitickest.com', 'demo123456');
      if (response.token) {
        router.push('/protected/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-bold text-primary">TipsiTickets</h1>
            <p className="text-xs text-muted-foreground">Outreach Dashboard</p>
          </div>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Enter your credentials to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-border space-y-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Demo Credentials:</p>
              <div className="text-xs space-y-1 bg-muted p-3 rounded font-mono">
                <p><span className="text-muted-foreground">Email:</span> <span className="font-semibold">demo@tipsitickest.com</span></p>
                <p><span className="text-muted-foreground">Password:</span> <span className="font-semibold">demo123456</span></p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full bg-transparent"
              disabled={loading}
              onClick={handleDemoLogin}
            >
              Try Demo Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
