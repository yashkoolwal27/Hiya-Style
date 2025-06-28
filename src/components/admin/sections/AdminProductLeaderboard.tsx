
'use client';

import type { Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { TrendingUp, Award } from 'lucide-react';
import { useProducts } from '@/context/ProductContext';

export default function AdminProductLeaderboard() {
  const { products } = useProducts();
  const sortedProductsBySales = [...products] 
    .filter(p => p.mockSalesCount && p.mockSalesCount > 0)
    .sort((a, b) => (b.mockSalesCount || 0) - (a.mockSalesCount || 0))
    .slice(0, 10); 

  return (
    <Card className="shadow-xl w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-headline flex items-center">
          <TrendingUp className="mr-3 h-6 w-6 text-primary" /> Product Leaderboard (Top Sellers)
        </CardTitle>
        <CardDescription>Most popular items based on mock sales data.</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedProductsBySales.length === 0 ? (
          <p className="text-muted-foreground">No sales data available for leaderboard.</p>
        ) : (
          <div className="space-y-4">
            {sortedProductsBySales.map((product, index) => (
              <div key={product.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-md hover:bg-muted/50 transition-colors">
                <Award className={`h-8 w-8 shrink-0 ${
                  index === 0 ? 'text-yellow-400' : 
                  index === 1 ? 'text-gray-400' : 
                  index === 2 ? 'text-yellow-600' : 
                  'text-primary/60'
                }`} />
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={50}
                  height={60}
                  className="rounded-md object-cover aspect-[3/4]"
                  data-ai-hint={`${product.category} ${product.colors[0] || ''}`}
                />
                <div className="flex-grow">
                  <Link href={`/products/${product.id}`} className="font-medium hover:text-primary">{product.name}</Link>
                  <p className="text-xs text-muted-foreground">{product.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-accent">{product.mockSalesCount} sold</p>
                  <p className="text-sm text-muted-foreground">${product.price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
