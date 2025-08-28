
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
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
      setAuthError(error.message);
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Success", description: "You're logged in with Google!" });
      router.push('/dashboard');
    } catch (error: any) {
        let description = error.message;
        if (error.code === 'auth/operation-not-allowed') {
            description = "Google Sign-In is not enabled for this project. Please enable it in the Firebase Console under Authentication > Sign-in method.";
        } else if (error.code === 'auth/popup-blocked' || error.code === 'auth/popup-blocked-by-browser') {
            description = "The Google Sign-In popup was blocked by your browser. Please allow popups for this site and try again. Look for a blocked popup icon in your browser's address bar.";
        } else if (error.code === 'auth/cancelled-popup-request') {
            description = "The Google Sign-In process was cancelled. Please try again.";
        } else if (error.code === 'auth/internal-error' || error.code === 'auth/requests-from-referer-are-blocked') {
            const currentUrl = window.location.origin;
            const link = `https://console.cloud.google.com/apis/credentials/key/${firebaseConfig.apiKey}?project=${firebaseConfig.projectId}`;
            description = `Requests from this URL (${currentUrl}) are blocked by your API key settings. Please go to the Google Cloud Console and add this URL to the list of allowed referrers for the key: ${firebaseConfig.apiKey}. You can edit the key here: ${link}`;
        }
       
      setAuthError(description);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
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
              <AlertDescription>{authError}</AlertDescription>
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
           <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
              {isLoading && !authError ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.google className="mr-2 h-4 w-4" />}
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
