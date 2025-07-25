
'use client'; // Make this a Client Component

import ProductCard from '@/components/products/ProductCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SearchIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation'; // Import useSearchParams
import { useProducts } from '@/context/ProductContext';

export default function ProductsPage() {
  const { products } = useProducts();
  const searchParams = useSearchParams(); // Use the hook
  const query = searchParams.get('query') || '';

  const filteredProducts = products.filter(product => {
    return query ? product.name.toLowerCase().includes(query.toLowerCase()) || product.description.toLowerCase().includes(query.toLowerCase()) : true;
  });

  return (
    <div className="space-y-8">
      <header className="bg-card p-6 rounded-lg shadow">
        <h1 className="text-4xl font-headline font-semibold text-primary">Explore Our Collection</h1>
        <p className="text-muted-foreground mt-2">Find your next favorite piece from our wide range of styles.</p>
      </header>
      
      <div className="bg-card p-4 rounded-lg shadow mb-8">
        <form method="GET" action="/products" className="flex items-end gap-4">
          <div className="flex-grow">
            <label htmlFor="search" className="block text-sm font-medium text-foreground mb-1">Search Products</label>
            <div className="relative">
              <Input type="text" name="query" id="search" placeholder="Search by name or description..." defaultValue={query} className="pl-10"/>
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
          <Button type="submit" className="self-end">
            <SearchIcon className="mr-2 h-4 w-4" /> Search
          </Button>
        </form>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-xl text-muted-foreground">No products found matching your criteria.</p>
          <p className="mt-2">Try adjusting your search terms.</p>
        </div>
      )}
    </div>
  );
}
