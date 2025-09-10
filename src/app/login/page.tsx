'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';
import { auth, firebaseConfig } from '@/lib/firebase';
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
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(true); // Start loading immediately for redirect check
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  
  useEffect(() => {
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          toast({ title: "Success", description: "You're logged in with Google!" });
          router.push('/dashboard');
        }
      } catch (error: any) {
        let description = error.message;
        if (error.code === 'auth/unauthorized-domain') {
            const currentDomain = window.location.hostname;
            const firebaseConsoleUrl = `https://console.firebase.google.com/u/0/project/${firebaseConfig.projectId}/authentication/settings`;
            description = `The current domain <strong>(${currentDomain})</strong> is not authorized for this operation. <br/><br/> Please go to your <a href="${firebaseConsoleUrl}" target="_blank" rel="noopener noreferrer" class="underline">Firebase Console</a> and add it to the list of authorized domains.`;
        } else if (error.code === 'auth/operation-not-allowed') {
            description = "Google Sign-In is not enabled for this project. Please enable it in the Firebase Console under Authentication > Sign-in method.";
        } else if (error.code === 'auth/popup-blocked') {
            description = "The sign-in pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
        } else if (error.code === 'auth/internal-error' || error.code === 'auth/requests-from-referer-are-blocked' || (error.message && error.message.includes('auth/requests-from-referer'))) {
            const currentUrl = window.location.origin;
            const link = `https://console.cloud.google.com/apis/credentials/key/${firebaseConfig.apiKey}?project=${firebaseConfig.projectId}`;
            description = `Requests from the URL <strong>(${currentUrl})</strong> are being blocked. This is a security setting on your API Key.<br/><br/><strong>To fix this:</strong><br/> 1. <a href="${link}" target="_blank" rel="noopener noreferrer" class="underline font-bold">Click here to go to your API key settings.</a><br/>2. Under "Authorised JavaScript origins", click "ADD URI".<br/>3. Paste the following URL: <strong>${currentUrl}</strong><br/>4. Click "Save".`;
        }
        setAuthError(description);
      } finally {
        setIsGoogleLoading(false);
      }
    };
    handleRedirectResult();
  }, [router, toast]);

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
      setAuthError(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
  };


  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[400px] gap-6">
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
                disabled={isLoading || isGoogleLoading}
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
                disabled={isLoading || isGoogleLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
               {isLoading && <Icons.spinner className="animate-spin mr-2" />}
              {isSigningUp ? 'Sign up' : 'Login'}
            </Button>
          </form>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                Or continue with
                </span>
            </div>
          </div>
           <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading || isGoogleLoading}>
              {isGoogleLoading ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.google className="mr-2 h-4 w-4" />}
               Google
            </Button>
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
