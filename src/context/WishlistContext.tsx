
'use client';

import type { WishlistItem, Product } from '@/types';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

interface WishlistContextType {
  wishlist: WishlistItem[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const { toast } = useToast();

  const addToWishlist = (product: Product) => {
    setWishlist((prevWishlist) => {
      if (prevWishlist.find(item => item.id === product.id)) {
        toast({ title: "Already in wishlist", description: `${product.name} is already in your wishlist.`, variant: "default" });
        return prevWishlist;
      }
      toast({ title: "Added to wishlist", description: `${product.name} has been added to your wishlist.` });
      return [...prevWishlist, { ...product }];
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist((prevWishlist) => {
      const itemToRemove = prevWishlist.find(item => item.id === productId);
      if (itemToRemove) {
        toast({ title: "Removed from wishlist", description: `${itemToRemove.name} has been removed from your wishlist.`, variant: "destructive" });
      }
      return prevWishlist.filter(item => item.id !== productId);
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some(item => item.id === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
