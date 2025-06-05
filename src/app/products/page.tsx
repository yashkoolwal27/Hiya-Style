
// This is a server component by default
import ProductCard from '@/components/products/ProductCard';
import { mockProducts, categories, brands } from '@/data/mock-data';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { FilterIcon, SearchIcon } from 'lucide-react';

// For now, filtering logic will be client-side if we make this a client component,
// or passed via searchParams for server-side.
// Keeping it simple: display all products. Advanced filtering is a future step.

export default function ProductsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    category?: string;
    brand?: string;
    // Add other filter params like price_min, price_max, size, color
  };
}) {
  const query = searchParams?.query || '';
  const selectedCategory = searchParams?.category || 'all';
  const selectedBrand = searchParams?.brand || 'all';

  const filteredProducts = mockProducts.filter(product => {
    const matchesQuery = query ? product.name.toLowerCase().includes(query.toLowerCase()) || product.description.toLowerCase().includes(query.toLowerCase()) : true;
    const matchesCategory = selectedCategory !== 'all' ? product.category === selectedCategory : true;
    const matchesBrand = selectedBrand !== 'all' ? product.brand === selectedBrand : true;
    return matchesQuery && matchesCategory && matchesBrand;
  });

  return (
    <div className="space-y-8">
      <header className="bg-card p-6 rounded-lg shadow">
        <h1 className="text-4xl font-headline font-semibold text-primary">Explore Our Collection</h1>
        <p className="text-muted-foreground mt-2">Find your next favorite piece from our wide range of styles.</p>
      </header>
      
      {/* Filters - This would ideally be a separate client component for interactivity */}
      <div className="bg-card p-4 rounded-lg shadow mb-8">
        <form method="GET" action="/products"> {/* Form submit reloads page with new searchParams */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-foreground mb-1">Search</label>
              <div className="relative">
                <Input type="text" name="query" id="search" placeholder="Search products..." defaultValue={query} className="pl-10"/>
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-foreground mb-1">Category</label>
              <Select name="category" defaultValue={selectedCategory}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="brand" className="block text-sm font-medium text-foreground mb-1">Brand</label>
              <Select name="brand" defaultValue={selectedBrand}>
                <SelectTrigger id="brand">
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  {brands.map(brand => <SelectItem key={brand} value={brand}>{brand}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full md:w-auto self-end">
              <FilterIcon className="mr-2 h-4 w-4" /> Apply Filters
            </Button>
          </div>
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
          <p className="mt-2">Try adjusting your filters or search terms.</p>
        </div>
      )}
    </div>
  );
}
