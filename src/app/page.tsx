
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useProducts } from '@/context/ProductContext';
import CampaignCard from '@/components/products/CampaignCard';
import { useState, useMemo } from 'react';

export default function HomePage() {
  const { products } = useProducts();
  const campaignCategories = ["All Category", "One Piece Dress", "Co-ord Sets", "Hair Accessories", "Ear Rings"];
  const [activeCategory, setActiveCategory] = useState(campaignCategories[0]);

  const campaignProducts = useMemo(() => {
    if (activeCategory === "All Category") {
      // Show a mix of up to 8 products for the "All Category" tab.
      return products.slice(0, 8);
    }
    // Filter by the active category name, case-insensitive.
    return products.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
  }, [products, activeCategory]);


  return (
    <div className="space-y-16 md:space-y-24">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[550px] flex items-center justify-center text-center text-white overflow-hidden">
        <Image
          src="https://firebasestorage.googleapis.com/v0/b/hiya-style-ai.firebasestorage.app/o/back.png?alt=media&token=f244a77f-c2ab-4feb-9c4a-a00e83b7999b"
          alt="Fashionable background offer"
          layout="fill"
          objectFit="cover"
          className="z-0"
          data-ai-hint="fashion sale model"
          priority
        />
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        
        <div className="relative z-20 container mx-auto px-4">
            <div className="space-y-6 max-w-2xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-bold">
                    The Greatest <span className="text-primary">Offer</span>
                </h1>
                <ul className="space-y-2 inline-block text-left text-lg">
                    <li className="flex items-center gap-2">
                        <ArrowRight className="h-5 w-5 text-primary" />
                        Valid until the end of August
                    </li>
                    <li className="flex items-center gap-2">
                        <ArrowRight className="h-5 w-5 text-primary" />
                        Limited edition available
                    </li>
                    <li className="flex items-center gap-2">
                        <ArrowRight className="h-5 w-5 text-primary" />
                        Choose from a wide range of colors
                    </li>
                    <li className="flex items-center gap-2">
                        <ArrowRight className="h-5 w-5 text-primary" />
                        All sizes included
                    </li>
                </ul>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" className="font-semibold">
                        ON SALE NOW <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                    <Button size="lg" variant="outline" className="font-semibold border-white text-white hover:bg-white/10 hover:text-white hover:border-white">
                        MORE OFFERS
                    </Button>
                </div>
            </div>
        </div>
      </section>

      {/* Featured Campaigns Section */}
      {products.length > 0 && (
        <section className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-8 md:mb-12">
            <div className="border-b-2 border-primary mb-4">
              <div className="flex flex-wrap justify-center -mb-px">
                {campaignCategories.map((category) => (
                  <Button
                    key={category}
                    variant="ghost"
                    onClick={() => setActiveCategory(category)}
                    className={`py-2 px-4 text-sm md:text-base font-semibold rounded-none ${activeCategory === category ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground'}`}
                  >
                    {category.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mt-2">Featured Campaigns</h2>
          </div>
          
          {campaignProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-8">
              {campaignProducts.map((product) => (
                <CampaignCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-muted-foreground">No products found in the "{activeCategory}" category.</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/products" passHref>
              <Button size="lg" variant="outline" className="font-semibold border-2 border-primary text-primary hover:bg-primary/10">
                VIEW MORE <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* How It Works Section */}
      <section className="bg-secondary py-16 md:py-24">
        <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
                <div className="relative group cursor-pointer">
                    <Image 
                        src="https://placehold.co/816x466.png"
                        alt="Starting a campaign video thumbnail"
                        width={816}
                        height={466}
                        className="rounded-lg shadow-xl"
                        data-ai-hint="fashion campaign video"
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors flex flex-col items-center justify-center rounded-lg">
                        <PlayCircle className="h-20 w-20 text-white/80 group-hover:text-white transition-colors" />
                        <p className="text-white font-bold text-2xl mt-4">STARTING A CAMPAIGN</p>
                    </div>
                </div>
                <div className="bg-accent text-accent-foreground p-8 md:p-12 rounded-lg shadow-xl">
                    <h2 className="text-3xl font-bold mb-4">How It Works</h2>
                    <p className="mb-6 opacity-90">
                        You can create a video demo to demonstrate how the app works. You can also generate QR codes for the app download links.
                    </p>
                    <div className="flex gap-4">
                        <div className="text-center">
                            <Image src="https://placehold.co/150x150.png" alt="QR Code for iOS" width={150} height={150} data-ai-hint="qr code" className="bg-white p-1 rounded-md" />
                            <p className="mt-2 text-sm font-semibold">Download for iOS</p>
                        </div>
                        <div className="text-center">
                            <Image src="https://placehold.co/150x150.png" alt="QR Code for Android" width={150} height={150} data-ai-hint="qr code" className="bg-white p-1 rounded-md" />
                            <p className="mt-2 text-sm font-semibold">Download for Android</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto px-4 py-12">
        <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Create and sell custom merchandise you believe in.</h2>
            <p className="text-muted-foreground mb-6">No up-front costs, no risk, no hazzle.</p>
            <Link href="/admin" passHref>
                <Button size="lg" className="font-semibold">
                    GET STARTED NOW <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </Link>
        </div>
      </section>
    </div>
  );
}
