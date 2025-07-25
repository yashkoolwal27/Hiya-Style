
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { Card, CardContent } from '@/components/ui/card';

interface CampaignCardProps {
  product: Product;
}

export default function CampaignCard({ product }: CampaignCardProps) {
  return (
    <Link href={`/products/${product.id}`} className="block group">
      <Card className="overflow-hidden border-none shadow-none rounded-none bg-transparent">
        <CardContent className="p-0 text-center">
          <div className="relative aspect-[4/5] w-full bg-secondary rounded-lg overflow-hidden mb-4">
            <Image
              src={product.images[0]}
              alt={product.name}
              layout="fill"
              objectFit="cover"
              className="transition-transform duration-300 group-hover:scale-105"
              data-ai-hint={`${product.name.substring(0,10)} tshirt`}
            />
          </div>
          <h3 className="font-semibold text-foreground truncate" title={product.name}>{product.name}</h3>
          <p className="text-sm text-muted-foreground">₹{product.price.toFixed(2)}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
