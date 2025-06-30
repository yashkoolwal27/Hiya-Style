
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
const ADMIN_ROUTES_PREFIXES = [ADMIN_PAGE_PATH]; 

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loadingAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // This effect handles the side-effect of navigation.
    if (loadingAuth) return;

    const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
    const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));
    
    if (!user && !isAccountPage) {
      router.push(ACCOUNT_PAGE_PATH);
    } else if (user) {
      if (isAccountPage) {
        router.push(user.isAdmin ? ADMIN_PAGE_PATH : HOME_PAGE_PATH);
      } else if (user.isAdmin && !isAdminRoute) {
        router.push(ADMIN_PAGE_PATH);
      } else if (!user.isAdmin && isAdminRoute) {
        toast({
          title: "Access Denied",
          description: "You do not have permission to access this page.",
          variant: "destructive",
        });
        router.push(HOME_PAGE_PATH);
      }
    }
  }, [user, loadingAuth, router, pathname, toast]);

  // This logic determines what to render to prevent content flashing.
  if (loadingAuth) {
    return (
      <div className="flex justify-center items-center h-screen w-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const isAccountPage = pathname.startsWith(ACCOUNT_PAGE_PATH);
  const isAdminRoute = ADMIN_ROUTES_PREFIXES.some(prefix => pathname.startsWith(prefix));

  if (!user && !isAccountPage) return null; // Waiting for redirect
  if (user && isAccountPage) return null; // Waiting for redirect
  if (user?.isAdmin && !isAdminRoute) return null; // Waiting for redirect
  if (user && !user.isAdmin && isAdminRoute) return null; // Waiting for redirect

  // If we reach here, the user is authorized for the current page.
  return <>{children}</>;
}
