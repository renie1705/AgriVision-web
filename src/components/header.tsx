
'use client';

import { Icons } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { auth } from "@/lib/firebase";
import { Skeleton } from "./ui/skeleton";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
    const { user, loading } = useAuth();
    const pathname = usePathname();
  
    const handleSignOut = async () => {
        await auth.signOut();
    };

    const isLandingPage = pathname === '/';

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-40">
      <div className="mx-auto max-w-7xl w-full px-4 md:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 md:gap-4">
            <Icons.logo className="h-8 w-8 text-primary" />
            <h1 className="text-xl md:text-3xl font-headline font-bold text-primary">
            AgriVision
            </h1>
        </Link>
        <div className="flex items-center gap-2 md:gap-4">
            <ModeToggle />
            {loading ? (
                <Skeleton className="h-10 w-10 rounded-full" />
            ) : user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
                                <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{user.displayName ?? 'User'}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                            {user.email}
                            </p>
                        </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                         <DropdownMenuItem asChild>
                           <Link href="/dashboard">Dashboard</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleSignOut}>
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                isLandingPage ? (
                    <Button asChild>
                        <Link href="/login">Get Started</Link>
                    </Button>
                ) : (
                    <Button asChild>
                        <Link href="/login">Login</Link>
                    </Button>
                )
            )}
        </div>
      </div>
    </header>
  );
}
