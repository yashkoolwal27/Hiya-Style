
'use client';

import Link from 'next/link';
import { ShoppingCart, UserCircle, Heart, Sparkles, LayoutGrid, LifeBuoy, Menu, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import * as React from 'react';

const baseNavLinksRaw = [
  { href: '/products', label: 'Products', icon: <LayoutGrid size={20} /> },
  { href: '/recommendations', label: 'AI Stylist', icon: <Sparkles size={20} /> },
];

const supportLinkRaw = { href: '/support', label: 'Support', icon: <LifeBuoy size={20} /> };
const adminSpecificLink = { href: '/admin', label: 'Admin Panel', icon: <ShieldCheck size={20} /> };

export default function Navbar() {
  const { cart } = useCart();
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishlistItems = wishlist.length;

  let navLinksToDisplay = [...baseNavLinksRaw];

  if (user?.isAdmin) {
    // Admin: Show only Admin Panel link in the main nav.
    navLinksToDisplay = [adminSpecificLink];
  } else {
    // Non-admin or guest: Show base links + support link
    navLinksToDisplay = [...baseNavLinksRaw, supportLinkRaw];
  }


  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-2xl font-headline text-primary hover:text-accent transition-colors">
          Hiya Style
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {navLinksToDisplay.map((link) => (
            <Link key={link.href} href={link.href} className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-1">
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-3">
          <Link href="/account/wishlist" passHref>
            <Button variant="ghost" size="icon" aria-label="Wishlist" className="relative">
              <Heart />
              {totalWishlistItems > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-accent-foreground bg-accent rounded-full transform translate-x-1/2 -translate-y-1/2">
                  {totalWishlistItems}
                </span>
              )}
            </Button>
          </Link>
          <Link href="/cart" passHref>
            <Button variant="ghost" size="icon" aria-label="Shopping Cart" className="relative">
              <ShoppingCart />
              {totalCartItems > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-accent-foreground bg-accent rounded-full transform translate-x-1/2 -translate-y-1/2">
                  {totalCartItems}
                </span>
              )}
            </Button>
          </Link>
          {user ? (
            <>
              <Link href="/account" passHref>
                <Button variant="ghost" size="icon" aria-label="My Account">
                  <UserCircle />
                </Button>
              </Link>
               <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
            </>
          ) : (
            <Link href="/account" passHref>
               <Button variant="default" size="sm">Login</Button>
            </Link>
          )}
          
          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[250px] sm:w-[300px] bg-card">
                <div className="p-6">
                  <Link href="/" className="text-2xl font-headline text-primary mb-6 block" onClick={() => setIsMobileMenuOpen(false)}>
                    Hiya Style
                  </Link>
                  <nav className="flex flex-col space-y-4">
                    {navLinksToDisplay.map((link) => (
                      <Link 
                        key={link.href} 
                        href={link.href} 
                        className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.icon}
                        {link.label}
                      </Link>
                    ))}
                    {/* Add account/cart/wishlist to mobile for logged out users or non-admins */}
                    {!user?.isAdmin && (
                      <>
                        <hr className="my-2"/>
                        <Link href="/account/wishlist" className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2" onClick={() => setIsMobileMenuOpen(false)}><Heart/> Wishlist</Link>
                        <Link href="/cart" className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2" onClick={() => setIsMobileMenuOpen(false)}><ShoppingCart/> Cart</Link>
                        <Link href="/account" className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2" onClick={() => setIsMobileMenuOpen(false)}><UserCircle/> Account</Link>
                      </>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

