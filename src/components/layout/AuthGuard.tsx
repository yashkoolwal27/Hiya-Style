
'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const HOME_PAGE_PATH = '/';
const ACCOUNT_PAGE_PATH = '/account';
const ADMIN_PAGE_PATH = '/admin';
const ADMIN_ROUTES_PREFIX = '/admin';

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loadingAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    if (loadingAuth) return;

    const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
    const isAdminRoute = pathname.startsWith(ADMIN_ROUTES_PREFIX);

    // Case 1: User is NOT logged in
    if (!user) {
      if (!isAccountPage) {
        router.push(ACCOUNT_PAGE_PATH);
      }
      return; // Stop further checks
    }

    // Case 2: User IS logged in
    // If a logged-in user (admin or not) is on the account page, redirect them away.
    if (isAccountPage) {
      router.push(user.isAdmin ? ADMIN_PAGE_PATH : HOME_PAGE_PATH);
      return;
    }

    // If a non-admin user tries to access an admin route, deny access and redirect.
    if (!user.isAdmin && isAdminRoute) {
      toast({
        title: "Access Denied",
        description: "You do not have permission to access this page.",
        variant: "destructive",
      });
      router.push(HOME_PAGE_PATH);
      return;
    }
    
    // Admins are allowed everywhere. Regular users are allowed on non-admin routes.
    // No more redirects needed for logged-in users.

  }, [user, loadingAuth, router, pathname, toast]);

  if (loadingAuth) {
    return (
      <div className="flex justify-center items-center h-screen w-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // This rendering logic prevents content flicker while waiting for a redirect.
  const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
  const isAdminRoute = pathname.startsWith(ADMIN_ROUTES_PREFIX);

  if (!user && !isAccountPage) return null; // Waiting for redirect to /account
  if (user && isAccountPage) return null; // Waiting for redirect from /account to / or /admin
  if (user && !user.isAdmin && isAdminRoute) return null; // Waiting for redirect from /admin to /

  // If we reach here, the user is authorized for the current page.
  return <>{children}</>;
}
