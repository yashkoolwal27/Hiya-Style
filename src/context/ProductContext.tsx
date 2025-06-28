
'use client';

import type { Product } from '@/types';
import { mockProducts as initialProducts } from '@/data/mock-data';
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProductSales: (productId: string, quantity: number) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const addProduct = (product: Product) => {
    setProducts((prevProducts) => [product, ...prevProducts]);
  };

  const updateProductSales = (productId: string, quantity: number) => {
    setProducts((prevProducts) =>
      prevProducts.map((p) =>
        p.id === productId
          ? { ...p, mockSalesCount: (p.mockSalesCount || 0) + quantity }
          : p
      )
    );
  };

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProductSales }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
