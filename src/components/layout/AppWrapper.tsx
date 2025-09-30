'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import type { ReactNode } from 'react';

export default function AppWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Hide Navbar and Footer on authentication pages and the admin panel (which has its own nav)
  const showNavAndFooter = !pathname.startsWith('/account') && !pathname.startsWith('/admin') && !pathname.startsWith('/checkout');

  return (
    <>
      {showNavAndFooter && <Navbar />}
      {children}
      {showNavAndFooter && <Footer />}
    </>
  );
}
