
'use client';

import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/products/ProductCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Heart, ArrowLeft } from 'lucide-react';

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="text-center py-20">
        <Heart className="mx-auto h-24 w-24 text-muted-foreground mb-6" />
        <h1 className="text-3xl font-headline mb-4">Your Wishlist is Empty</h1>
        <p className="text-muted-foreground mb-8">
          Start exploring and add your favorite items to your wishlist!
        </p>
        <Link href="/products">
          <Button size="lg">
             <ArrowLeft className="mr-2 h-5 w-5" /> Discover Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-headline font-semibold text-primary">My Wishlist</h1>
        <p className="text-muted-foreground mt-1">Your saved favorite items.</p>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
