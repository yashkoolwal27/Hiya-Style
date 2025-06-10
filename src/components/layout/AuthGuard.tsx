'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

// Routes
const ACCOUNT_PAGE_PATH = '/account';
const ADMIN_ROUTES_PREFIXES = ['/admin']; // Handles /admin and any sub-routes like /admin/settings

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const isAccountPage = pathname === ACCOUNT_PAGE_PATH;
    const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));

    if (!user) { // User is NOT logged in
      if (!isAccountPage) {
        // If not logged in and not on the account page, redirect to account page
        router.push(ACCOUNT_PAGE_PATH);
      }
      // If on account page and not logged in, allow to stay (to login/signup)
    } else { // User IS logged in
      if (isAdminRoute) {
        if (!user.isAdmin) {
          // If logged in, on an admin route, but not an admin, show error and redirect to home
          toast({
            title: "Access Denied",
            description: "You do not have permission to access this page.",
            variant: "destructive",
          });
          router.push('/');
        }
        // If user is admin and on admin route, allow (AuthGuard will render children below)
      }
      // For any other route when logged in (including /account which becomes their dashboard), allow.
      // If they are logged in and somehow on /account trying to see login (which AccountPage handles), it's fine.
    }
  }, [user, router, pathname, toast]);

  // Prevent flash of content during redirection by returning null until redirection is complete
  const isAccountPage = pathname === ACCOUNT_PAGE_PATH;
  const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));

  if (!user && !isAccountPage) {
    // Not logged in AND not on the account page (meaning a redirect to /account is pending)
    return null; 
  }

  if (user && !user.isAdmin && isAdminRoute) {
    // Logged in, IS NOT an admin, BUT IS on an admin route (meaning a redirect to / is pending)
    return null;
  }

  return <>{children}</>;
}
