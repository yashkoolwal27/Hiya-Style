'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

// Routes
const HOME_PAGE_PATH = '/';
const ACCOUNT_PAGE_PATH = '/account';
const ADMIN_PAGE_PATH = '/admin';
const ADMIN_ROUTES_PREFIXES = [ADMIN_PAGE_PATH]; 

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // Route checks
    const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
    const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));
    const isHomePage = pathname === HOME_PAGE_PATH;

    if (!user) {
      // If user is not logged in, they can only be on the account page for login/signup.
      // Redirect them there from anywhere else.
      if (!isAccountPage) {
        router.push(ACCOUNT_PAGE_PATH);
      }
    } else {
      // --- User is logged in ---
      if (user.isAdmin) {
        // If an admin lands on the homepage or account pages, redirect them to the admin dashboard.
        if (isHomePage || isAccountPage) {
          router.push(ADMIN_PAGE_PATH);
        }
        // Admins can access any other page, including their own admin routes.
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
        // Regular users can access all other non-admin pages.
      }
    }
  }, [user, router, pathname, toast]);

  // Prevent flash of content during redirection by returning null until redirection is complete
  const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
  const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));
  const isHomePage = pathname === HOME_PAGE_PATH;

  if (!user && !isAccountPage) {
    // Not logged in AND not on the account page (redirect to /account is pending)
    return null; 
  }

  if (user && user.isAdmin && (isHomePage || isAccountPage)) {
    // Logged in, IS an admin, BUT IS on the homepage or account page (redirect to /admin is pending)
    return null;
  }

  if (user && !user.isAdmin && isAdminRoute) {
    // Logged in, IS NOT an admin, BUT IS on an admin route (redirect to / is pending)
    return null;
  }

  return <>{children}</>;
}
