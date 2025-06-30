'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

// Routes
const HOME_PAGE_PATH = '/';
const ACCOUNT_PAGE_PATH = '/account';
const ADMIN_PAGE_PATH = '/admin';
const ADMIN_ROUTES_PREFIXES = [ADMIN_PAGE_PATH]; 

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loadingAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const previousUserRef = useRef(user);

  useEffect(() => {
    const previousUser = previousUserRef.current;
    
    if (loadingAuth) {
      return; // Don't run any logic while auth state is loading
    }
    
    const justLoggedIn = !previousUser && user;

    // Route checks
    const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
    const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));
    const isHomePage = pathname === HOME_PAGE_PATH;

    if (justLoggedIn) {
      toast({ title: "Login Successful", description: `Welcome back, ${user.name}!` });
      if (user.isAdmin) {
        router.push(ADMIN_PAGE_PATH);
      } else {
        router.push(HOME_PAGE_PATH);
      }
    } else if (!user) {
      // If user is not logged in, they must be on account page to login/signup.
      // Redirect them there from anywhere else.
      if (!isAccountPage) {
        router.push(ACCOUNT_PAGE_PATH);
      }
    } else {
      // --- User is already logged in and navigating ---
      if (user.isAdmin) {
        // If an admin tries to access non-admin pages like home or account, redirect them.
        if (isHomePage || isAccountPage) {
          router.push(ADMIN_PAGE_PATH);
        }
      } else {
        // If a regular user tries to access an admin route, block them.
        if (isAdminRoute) {
          toast({
            title: "Access Denied",
            description: "You do not have permission to access this page.",
            variant: "destructive",
          });
          router.push(HOME_PAGE_PATH);
        }
      }
    }

    // Update ref at the end of the effect, after all logic has run
    previousUserRef.current = user;

  }, [user, loadingAuth, router, pathname, toast]);

  // Prevent flash of content during redirection or auth loading
  if (loadingAuth) {
    return null; // Or a loading spinner component
  }
  
  const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
  const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));
  const isHomePage = pathname === HOME_PAGE_PATH;

  if (!user && !isAccountPage) {
    return null; 
  }

  if (user && user.isAdmin && (isHomePage || isAccountPage)) {
    return null;
  }

  if (user && !user.isAdmin && isAdminRoute) {
    return null;
  }

  return <>{children}</>;
}
