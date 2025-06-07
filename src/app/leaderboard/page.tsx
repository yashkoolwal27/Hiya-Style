
import { mockProducts } from '@/data/mock-data';
import type { Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { TrendingUp, Award } from 'lucide-react';

export default function LeaderboardPage() {
  const sortedProducts = [...mockProducts]
    .filter(p => p.mockSalesCount && p.mockSalesCount > 0)
    .sort((a, b) => (b.mockSalesCount || 0) - (a.mockSalesCount || 0));

  return (
    <div className="space-y-8">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <TrendingUp className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Product Leaderboard</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Discover our most popular and best-selling items based on recent activity.
        </p>
      </header>

      {sortedProducts.length === 0 ? (
        <Card className="shadow-xl">
          <CardContent className="p-6 text-center">
            <p className="text-xl text-muted-foreground">No sales data available to display the leaderboard yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {sortedProducts.map((product, index) => (
            <Card key={product.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col sm:flex-row items-center">
              <CardHeader className="p-4 flex-shrink-0 w-full sm:w-auto">
                <div className="flex items-center justify-center sm:justify-start">
                  <Award className={`h-10 w-10 mr-3 ${
                    index === 0 ? 'text-yellow-400' : 
                    index === 1 ? 'text-gray-400' : 
                    index === 2 ? 'text-yellow-600' : 
                    'text-primary/50'
                  }`} />
                  <span className="text-3xl font-bold text-primary">#{index + 1}</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-grow flex flex-col sm:flex-row items-center gap-4 w-full">
                <Link href={`/products/${product.id}`} className="block shrink-0">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={100}
                    height={120}
                    className="rounded-md object-cover aspect-[3/4]"
                    data-ai-hint={`${product.category} ${product.colors[0] || ''}`}
                  />
                </Link>
                <div className="flex-grow text-center sm:text-left">
                  <Link href={`/products/${product.id}`}>
                    <h2 className="text-xl font-headline hover:text-primary transition-colors">{product.name}</h2>
                  </Link>
                  <p className="text-sm text-muted-foreground">{product.category}</p>
                  <p className="text-lg font-semibold text-accent mt-1">
                    {product.mockSalesCount} units sold
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
