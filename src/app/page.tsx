
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/products/ProductCard';
import Image from 'next/image';
import { Sparkles, ShoppingBag } from 'lucide-react';
import { useProducts } from '@/context/ProductContext';

export default function HomePage() {
  const { products } = useProducts();
  const featuredProducts = products.slice(0, 4); // Show first 4 products as featured

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary/10 via-background to-accent/10 rounded-lg shadow-lg p-8 md:p-16 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          {/* You can add a subtle background pattern or image here */}
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-primary mb-4">
            Discover Your Unique Style
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 mb-8 max-w-2xl mx-auto">
            Explore the latest trends and get personalized outfit recommendations from Hiya, your Style Assistant.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/products" passHref>
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-md transition-transform hover:scale-105">
                <ShoppingBag className="mr-2 h-5 w-5" /> Shop Collection
              </Button>
            </Link>
            <Link href="/recommendations" passHref>
              <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary/10 font-medium shadow-md transition-transform hover:scale-105">
                <Sparkles className="mr-2 h-5 w-5 text-accent" /> Get AI Styling
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section>
          <h2 className="text-3xl font-headline font-semibold text-center mb-8">Featured Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/products" passHref>
              <Button variant="outline" size="lg">View All Products</Button>
            </Link>
          </div>
        </section>
      )}

      {/* Why Choose Hiya Section */}
      <section className="bg-card p-8 rounded-lg shadow-lg">
        <h2 className="text-3xl font-headline font-semibold text-center mb-8">Why Hiya Style?</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="p-4">
            <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-headline font-medium mb-2">Personalized Styling</h3>
            <p className="text-foreground/70">Our AI understands your taste to suggest outfits you'll love.</p>
          </div>
          <div className="p-4">
            <LayoutGridIcon className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-headline font-medium mb-2">Curated Collections</h3>
            <p className="text-foreground/70">Discover hand-picked items from top brands and new designers.</p>
          </div>
          <div className="p-4">
            <TruckIcon className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-headline font-medium mb-2">Seamless Shopping</h3>
            <p className="text-foreground/70">Enjoy a smooth and delightful shopping experience from browse to checkout.</p>
          </div>
        </div>
      </section>
      
      {/* Call to Action for AI Recommendations */}
       <section className="text-center py-12 bg-primary/5 rounded-lg">
        <h2 className="text-3xl font-headline font-semibold mb-4 text-primary">Ready to Elevate Your Style?</h2>
        <p className="text-lg text-foreground/80 mb-6 max-w-xl mx-auto">
          Let our AI stylist help you find the perfect look. It's quick, easy, and fun!
        </p>
        <Link href="/recommendations" passHref>
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-medium shadow-lg transition-transform hover:scale-105">
            Try AI Stylist Now
          </Button>
        </Link>
      </section>
    </div>
  );
}

function LayoutGridIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  )
}

function TruckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11" />
      <path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2" />
      <circle cx="7" cy="18" r="2" />
      <path d="M15 18H9" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  )
}
