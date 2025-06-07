
'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

// Routes that require standard authentication
const PROTECTED_ROUTES_EXACT = ['/cart', '/recommendations', '/account/wishlist', '/products'];
const PROTECTED_ROUTES_STARTS_WITH = ['/products/']; 

// Admin routes
const ADMIN_ROUTES = ['/admin'];

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const isAdminRoute = ADMIN_ROUTES.some(prefix => pathname.startsWith(prefix));

    if (isAdminRoute) {
      if (!user) {
        router.push('/account');
        return;
      }
      if (!user.isAdmin) {
        toast({
          title: "Access Denied",
          description: "You do not have permission to access this page.",
          variant: "destructive",
        });
        router.push('/'); 
        return;
      }
    } else {
      const isProtectedRouteExact = PROTECTED_ROUTES_EXACT.includes(pathname);
      const isProtectedRouteStartsWith = PROTECTED_ROUTES_STARTS_WITH.some(prefix => pathname.startsWith(prefix) && pathname !== '/products');
      const isActuallyProtected = isProtectedRouteExact || isProtectedRouteStartsWith;

      if (!user && isActuallyProtected) {
        router.push('/account');
      }
    }
  }, [user, router, pathname, toast]);
  
  const isAdminRoute = ADMIN_ROUTES.some(prefix => pathname.startsWith(prefix));
  if (isAdminRoute && user && !user.isAdmin) {
    // If user is logged in but not admin and trying to access admin route, show nothing or loader until redirect.
    return null; 
  }


  return <>{children}</>;
}
