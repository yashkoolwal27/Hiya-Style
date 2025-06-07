
'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

// Routes that require authentication
const PROTECTED_ROUTES_EXACT = ['/cart', '/recommendations', '/account/wishlist', '/products', '/leaderboard'];
const PROTECTED_ROUTES_STARTS_WITH = ['/products/']; // For product detail pages like /products/1

export default function AuthGuard({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const isProtectedRouteExact = PROTECTED_ROUTES_EXACT.includes(pathname);
    // Check if the path starts with any of the prefixes in PROTECTED_ROUTES_STARTS_WITH
    // but ensure it's not the base /products page itself if /products is handled by PROTECTED_ROUTES_EXACT.
    // However, since /products is already in PROTECTED_ROUTES_EXACT, this mainly catches /products/some-id
    const isProtectedRouteStartsWith = PROTECTED_ROUTES_STARTS_WITH.some(prefix => pathname.startsWith(prefix) && pathname !== '/products');
    
    const isActuallyProtected = isProtectedRouteExact || isProtectedRouteStartsWith;

    if (!user && isActuallyProtected) {
      router.push('/account');
    }
  }, [user, router, pathname]);

  // If the user is not logged in and trying to access a protected route,
  // children might render briefly before redirection.
  // To prevent this, you could return a loader here, but for simplicity,
  // we rely on the quick redirect.
  // Example:
  // const isProtected = PROTECTED_ROUTES_EXACT.includes(pathname) || PROTECTED_ROUTES_STARTS_WITH.some(prefix => pathname.startsWith(prefix));
  // if (!user && isProtected) {
  //   return <div>Loading...</div>; // Or a global loader/spinner
  // }

  return <>{children}</>;
}
