
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Heart, Eye } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { toast } = useToast();

  const handleAddToCart = () => {
    if (product.sizes.length > 0 && product.colors.length > 0) {
      addToCart(product, 1, product.sizes[0], product.colors[0]); // Default to first size/color
    } else if (product.sizes.length > 0) {
      addToCart(product, 1, product.sizes[0], ''); // Default to first size if no colors
    } else if (product.colors.length > 0) {
      addToCart(product, 1, '', product.colors[0]); // Default to first color if no sizes
    }
    else {
       addToCart(product, 1, '', ''); // No size/color needed
    }
  };

  const handleToggleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      <CardHeader className="p-0">
        <Link href={`/products/${product.id}`} className="block relative aspect-[3/4] w-full group">
          <Image
            src={product.images[0]}
            alt={product.name}
            layout="fill"
            objectFit="cover"
            className="transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={`${product.category} ${product.colors[0] || ''}`}
          />
           <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
             <Button variant="outline" size="sm" className="bg-background/80 text-foreground">
               <Eye className="mr-2 h-4 w-4" /> View Details
             </Button>
           </div>
        </Link>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline mb-1 truncate" title={product.name}>
          <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
            {product.name}
          </Link>
        </CardTitle>
        <p className="text-sm text-muted-foreground mb-2">{product.category}</p>
        <p className="text-xl font-semibold text-primary">${product.price.toFixed(2)}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button onClick={handleAddToCart} className="flex-1" size="sm" disabled={product.stock === 0}>
          <ShoppingCart className="mr-2 h-4 w-4" /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </Button>
        <Button variant={isInWishlist(product.id) ? "default" : "outline"} size="icon" onClick={handleToggleWishlist} aria-label="Toggle Wishlist">
          <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
        </Button>
      </CardFooter>
    </Card>
  );
}
