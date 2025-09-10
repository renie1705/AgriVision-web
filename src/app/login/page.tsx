'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import Link from 'next/link';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);
    try {
      if (isSigningUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: 'Success', description: "You've signed up successfully!" });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: 'Success', description: "You're logged in!" });
      }
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setAuthError('An account with this email already exists. Please log in.');
      } else {
        setAuthError(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="mx-auto grid w-full max-w-[400px] gap-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/" className="flex items-center gap-4">
              <Icons.logo className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-headline font-bold text-primary">
                AgriVision
              </h1>
            </Link>
          </div>
          <div className="grid gap-2">
            <h2 className="text-2xl font-bold font-headline">{isSigningUp ? 'Create an account' : 'Login'}</h2>
            <p className="text-balance text-muted-foreground">
              Enter your email below to {isSigningUp ? 'create your account' : 'login to your account'}
            </p>
          </div>
          {authError && (
             <Alert variant="destructive">
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription className="break-words">
                <span dangerouslySetInnerHTML={{ __html: authError }} />
              </AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleAuth} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                {!isSigningUp && (
                    <Link
                    href="#"
                    className="ml-auto inline-block text-sm underline"
                  >
                    Forgot your password?
                  </Link>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
               {isLoading && <Icons.spinner className="animate-spin mr-2" />}
              {isSigningUp ? 'Sign up' : 'Login'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            {isSigningUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <Button variant="link" className="p-0" onClick={() => { setIsSigningUp(!isSigningUp); setAuthError(null); }}>
                {isSigningUp ? 'Log in' : 'Sign up'}
            </Button>
          </div>
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
          src="https://picsum.photos/1200/800"
          alt="Image"
          width="1200"
          height="800"
          data-ai-hint="agriculture field"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
