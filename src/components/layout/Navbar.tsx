'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, UserCircle, Heart, Sparkles, LayoutGrid, LifeBuoy, Menu, ShieldCheck, PackagePlus, TrendingUp, ListOrdered, LogOut, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// Links for regular users and guests
const baseNavLinks = [
  { href: '/products', label: 'Products', icon: <LayoutGrid size={20} /> },
  { href: '/recommendations', label: 'AI Stylist', icon: <Sparkles size={20} /> },
  { href: '/ai-image', label: 'AI Image Gen', icon: <ImageIcon size={20} /> },
  { href: '/support', label: 'Support', icon: <LifeBuoy size={20} /> },
];

// Links for admins in the MOBILE menu, as requested
const adminMobileNavLinks = [
    { href: '/admin?view=addProduct', label: 'Add Product', icon: <PackagePlus size={20} /> },
    { href: '/admin?view=leaderboard', label: 'Leaderboard', icon: <TrendingUp size={20} /> },
    { href: '/admin?view=orders', label: 'Manage Orders', icon: <ListOrdered size={20} /> },
    { href: '/recommendations', label: 'AI Stylist Page', icon: <Sparkles size={20} /> },
    { href: '/products', label: 'View Products Page', icon: <LayoutGrid size={20} /> },
];

// Single link for admins on DESKTOP
const adminDesktopLink = { href: '/admin', label: 'Admin Panel', icon: <ShieldCheck size={20} /> };


export default function Navbar() {
  const { cart } = useCart();
  const { user, logout, loadingAuth } = useAuth();
  const { wishlist } = useWishlist();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishlistItems = wishlist.length;

  // Determine which links to show in the mobile menu's main section
  const mobileNavLinks = user?.isAdmin ? adminMobileNavLinks : baseNavLinks;
  
  const logoUrl = "https://firebasestorage.googleapis.com/v0/b/hiya-style-ai.firebasestorage.app/o/logo.png?alt=media&token=1bc09778-3bf3-482e-b2f2-2ccf0502a52f";

  return (
    <header className="bg-card shadow-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <Image
            src={logoUrl}
            alt="Hiya Style Logo"
            width={140}
            height={35}
            priority
            className="h-auto w-auto"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {loadingAuth ? (
            <div className="flex items-center space-x-6">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-24" />
            </div>
          ) : user?.isAdmin ? (
             <Link key={adminDesktopLink.href} href={adminDesktopLink.href} className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-1">
                {adminDesktopLink.icon}
                {adminDesktopLink.label}
             </Link>
          ) : (
            baseNavLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-1">
                {link.icon}
                {link.label}
              </Link>
            ))
          )}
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
          
          {loadingAuth ? (
            <Skeleton className="h-9 w-20" />
          ) : user ? (
            <>
              <Link href="/account" passHref>
                <Button variant="ghost" size="icon" aria-label="My Account">
                  <UserCircle />
                </Button>
              </Link>
               <Button variant="outline" size="sm" onClick={logout} className="hidden sm:inline-flex">Logout</Button>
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
                  <Link href="/" className="mb-6 block" onClick={() => setIsMobileMenuOpen(false)}>
                     <Image
                        src={logoUrl}
                        alt="Hiya Style Logo"
                        width={140}
                        height={35}
                        priority
                        className="h-auto w-auto"
                      />
                  </Link>
                  <nav className="flex flex-col space-y-4">
                    {mobileNavLinks.map((link) => (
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
                    
                    <hr className="my-2"/>
                    
                    {/* Common mobile links */}
                    {loadingAuth ? (
                      <Skeleton className="h-8 w-full" />
                    ) : user ? (
                        <>
                         <Link href="/account" className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2" onClick={() => setIsMobileMenuOpen(false)}><UserCircle/> My Account</Link>
                         <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="text-left w-full text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2">
                             <LogOut/> Logout
                         </button>
                        </>
                    ) : (
                        <Link href="/account" className="text-foreground hover:text-primary transition-colors font-medium flex items-center gap-2 py-2" onClick={() => setIsMobileMenuOpen(false)}><UserCircle/> Login / Sign Up</Link>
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
