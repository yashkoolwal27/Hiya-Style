
'use client';

import type { CartItem, Product } from '@/types';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, selectedSize: string, selectedColor: string) => void;
  removeFromCart: (productId: string, selectedSize: string, selectedColor: string) => void;
  updateQuantity: (productId: string, selectedSize: string, selectedColor: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();

  const addToCart = (product: Product, quantity: number, selectedSize: string, selectedColor: string) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) => item.id === product.id && item.selectedSize === selectedSize && item.selectedColor === selectedColor
      );

      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity += quantity;
        if (updatedCart[existingItemIndex].quantity > product.stock) {
            updatedCart[existingItemIndex].quantity = product.stock;
            toast({ title: "Stock limit reached", description: `Cannot add more than ${product.stock} items.`, variant: "destructive" });
        } else {
            toast({ title: "Item updated in cart", description: `${product.name} quantity increased.` });
        }
        return updatedCart;
      } else {
        if (quantity > product.stock) {
            toast({ title: "Stock limit reached", description: `Cannot add ${quantity} items. Only ${product.stock} available.`, variant: "destructive" });
            return [...prevCart, { ...product, quantity: product.stock, selectedSize, selectedColor }];
        }
        toast({ title: "Item added to cart", description: `${product.name} has been added to your cart.` });
        return [...prevCart, { ...product, quantity, selectedSize, selectedColor }];
      }
    });
  };

  const removeFromCart = (productId: string, selectedSize: string, selectedColor: string) => {
    setCart((prevCart) => {
      const itemToRemove = prevCart.find(item => item.id === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor);
      if (itemToRemove) {
          toast({ title: "Item removed", description: `${itemToRemove.name} has been removed from your cart.`, variant: "destructive" });
      }
      return prevCart.filter(item => !(item.id === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor));
    });
  };

  const updateQuantity = (productId: string, selectedSize: string, selectedColor: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId && item.selectedSize === selectedSize && item.selectedColor === selectedColor) {
          if (quantity <= 0) {
            toast({ title: "Item removed", description: `${item.name} has been removed due to zero quantity.`, variant: "destructive"});
            return null; // Will be filtered out
          }
          if (quantity > item.stock) {
            toast({ title: "Stock limit reached", description: `Cannot set quantity to ${quantity}. Only ${item.stock} available.`, variant: "destructive" });
            return { ...item, quantity: item.stock };
          }
          toast({ title: "Quantity updated", description: `Quantity for ${item.name} updated to ${quantity}.` });
          return { ...item, quantity };
        }
        return item;
      }).filter(Boolean) as CartItem[] // Filter out null items
    );
  };

  const clearCart = () => {
    setCart([]);
    toast({ title: "Cart cleared", description: "All items have been removed from your cart." });
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
