
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import type { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { Star, ShoppingCart, Heart, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import ProductCard from '@/components/products/ProductCard';
import { useProducts } from '@/context/ProductContext';


export default function ProductDetailPage({ params }: { params: { productId: string } }) {
  const { products } = useProducts();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);

  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    const foundProduct = products.find(p => p.id === params.productId);
    if (foundProduct) {
      setProduct(foundProduct);
      if (foundProduct.sizes.length > 0) setSelectedSize(foundProduct.sizes[0]);
      if (foundProduct.colors.length > 0) setSelectedColor(foundProduct.colors[0]); // Default to the first color
    }
  }, [params.productId, products]);

  if (!product) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-headline">Product Not Found</h1>
        <p className="text-muted-foreground">Sorry, we couldn't find the product you're looking for.</p>
        <Link href="/products" className="mt-4 inline-block">
          <Button variant="outline">Back to Products</Button>
        </Link>
      </div>
    );
  }
  
  const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);


  const handleAddToCart = () => {
    if (!selectedSize && product.sizes.length > 0) {
      toast({ title: "Selection Missing", description: "Please select a size.", variant: "destructive" });
      return;
    }
    // selectedColor will default to product.colors[0] if available and not changed by user
    if (!selectedColor && product.colors.length > 0) {
        toast({ title: "Selection Missing", description: "Please select a color.", variant: "destructive" });
        return;
    }
    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const handleToggleWishlist = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleQuantityChange = (amount: number) => {
    setQuantity(prev => {
      const newQuantity = prev + amount;
      if (newQuantity < 1) return 1;
      if (newQuantity > product.stock) {
        toast({ title: "Stock limit", description: `Only ${product.stock} items available.`, variant: "destructive"});
        return product.stock;
      }
      return newQuantity;
    });
  };

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);

  const averageRating = product.reviews.length > 0 
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;

  return (
    <div className="space-y-12">
      <Card className="overflow-hidden shadow-xl">
        <div className="grid md:grid-cols-2 gap-0 md:gap-8">
          {/* Image Gallery */}
          <div className="relative group">
            <div className="aspect-[3/4] w-full relative">
              <Image
                src={product.images[currentImageIndex]}
                alt={`${product.name} - view ${currentImageIndex + 1}`}
                layout="fill"
                objectFit="cover"
                className="transition-opacity duration-300"
                data-ai-hint={`${product.category} ${product.colors[0] || ''} detail`}
              />
            </div>
            {product.images.length > 1 && (
              <>
                <Button variant="ghost" size="icon" className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/50 hover:bg-background/80 text-foreground" onClick={prevImage}><ChevronLeft /></Button>
                <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/50 hover:bg-background/80 text-foreground" onClick={nextImage}><ChevronRight /></Button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                  {product.images.map((_, index) => (
                    <button key={index} onClick={() => setCurrentImageIndex(index)} className={`h-2 w-2 rounded-full ${index === currentImageIndex ? 'bg-primary' : 'bg-muted'}`}></button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Product Details */}
          <div className="p-6 md:p-8 flex flex-col justify-center">
            <h1 className="text-3xl md:text-4xl font-headline font-bold mb-2">{product.name}</h1>
            <p className="text-muted-foreground text-sm mb-4">{product.category}</p>
            
            <div className="flex items-center mb-4">
              {product.reviews.length > 0 && (
                <>
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-5 w-5 ${i < Math.round(averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                    ))}
                  </div>
                  <span className="ml-2 text-muted-foreground">({product.reviews.length} reviews)</span>
                  <Separator orientation="vertical" className="h-5 mx-3" />
                </>
              )}
              {product.stock > 0 ? (
                <span className="text-green-600 font-medium flex items-center"><CheckCircle className="h-5 w-5 mr-1"/> In Stock ({product.stock} left)</span>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              )}
            </div>

            <p className="text-3xl font-semibold text-primary mb-6">${product.price.toFixed(2)}</p>
            
            <p className="text-foreground/80 mb-6 whitespace-pre-line">{product.description}</p>

            {product.colors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-foreground mb-2">Color: <span className="font-bold">{selectedColor || product.colors[0]}</span></h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <Button 
                      key={color} 
                      variant={selectedColor === color ? 'default' : 'outline'} 
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-full h-10 w-10 p-0 border-2 ${selectedColor === color ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-gray-300'}`}
                      style={{ backgroundColor: color.split(' ')[0].toLowerCase() }} 
                      aria-label={`Select color ${color}`}
                    >
                      {selectedColor === color && <CheckCircle className="h-5 w-5 text-primary-foreground/70"/>}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-foreground mb-2">Size: <span className="font-bold">{selectedSize}</span></h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <Button key={size} variant={selectedSize === size ? 'default' : 'outline'} onClick={() => setSelectedSize(size)}>
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex items-center mb-6">
              <h3 className="text-sm font-medium text-foreground mr-4">Quantity:</h3>
              <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1}><ChevronLeft className="h-4 w-4"/></Button>
                <span className="px-4 w-12 text-center">{quantity}</span>
                <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(1)} disabled={quantity >= product.stock}><ChevronRight className="h-4 w-4"/></Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" onClick={handleAddToCart} className="flex-1" disabled={product.stock === 0}>
                <ShoppingCart className="mr-2 h-5 w-5" /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <Button variant={isInWishlist(product.id) ? "default" : "outline"} size="lg" onClick={handleToggleWishlist} className="flex-1 border-primary text-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Heart className={`mr-2 h-5 w-5 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                {isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Reviews Section */}
      {product.reviews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Customer Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {product.reviews.map(review => (
              <div key={review.id} className="border-b pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-center mb-1">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted'}`} />
                    ))}
                  </div>
                  <p className="ml-2 font-semibold">{review.userName}</p>
                  <p className="ml-auto text-xs text-muted-foreground">{new Date(review.date).toLocaleDateString()}</p>
                </div>
                <p className="text-foreground/80">{review.comment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      
      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-2xl font-headline font-semibold mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(relatedProduct => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
