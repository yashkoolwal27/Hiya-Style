
'use client';

import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, PlusCircle, MinusCircle, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { allMockAdminOrders, mockProducts } from '@/data/mock-data'; // Import for modification
import type { MockAdminOrder } from '@/types';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const estimatedTax = subtotal * 0.08; // Example 8% tax
  const total = subtotal + estimatedTax;

  const handleProceedToCheckout = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to proceed to checkout.",
        variant: "destructive",
      });
      // Optionally redirect to login, though AuthGuard should handle cart page access
      return;
    }

    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Your cart is empty. Add some products to checkout.",
        variant: "destructive",
      });
      return;
    }

    // Create a new mock admin order
    const newOrderId = `ORD${(allMockAdminOrders.length + 1).toString().padStart(3, '0')}-${Date.now().toString().slice(-4)}`;
    const newOrder: MockAdminOrder = {
      id: newOrderId,
      customerName: user.name,
      customerEmail: user.email,
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      total: total,
      items: cart.map(item => ({ name: item.name, quantity: item.quantity })),
      status: 'Pending',
      shippingAddress: user.address || '123 Mockingbird Lane', // Placeholder if user has no address
    };

    // Add to global mock orders
    allMockAdminOrders.push(newOrder);

    // Update mockSalesCount for products
    cart.forEach(cartItem => {
      const productIndex = mockProducts.findIndex(p => p.id === cartItem.id);
      if (productIndex > -1) {
        mockProducts[productIndex].mockSalesCount = (mockProducts[productIndex].mockSalesCount || 0) + cartItem.quantity;
      }
    });

    clearCart(); // Clear the user's cart

    toast({
      title: "Order Placed (Mock)",
      description: `Your order #${newOrderId} has been submitted and is pending confirmation. It will appear in the admin panel and your account shortly.`,
    });

    // Optionally, could redirect to account page or a thank you page
    // router.push('/account'); 
  };


  if (cart.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingBag className="mx-auto h-24 w-24 text-muted-foreground mb-6" />
        <h1 className="text-3xl font-headline mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/products">
          <Button size="lg">
            <ArrowLeft className="mr-2 h-5 w-5" /> Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-headline font-semibold text-primary">Your Shopping Cart</h1>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {cart.map((item) => (
            <Card key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="overflow-hidden shadow-md">
              <CardContent className="p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <Link href={`/products/${item.id}`} className="block shrink-0">
                  <Image
                    src={item.images[0]}
                    alt={item.name}
                    width={100}
                    height={120}
                    className="rounded-md object-cover aspect-[3/4]"
                    data-ai-hint={`${item.category} ${item.colors[0] || ''}`}
                  />
                </Link>
                <div className="flex-grow">
                  <Link href={`/products/${item.id}`}>
                    <h2 className="text-lg font-headline hover:text-primary transition-colors">{item.name}</h2>
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {item.selectedColor && `Color: ${item.selectedColor}`}
                    {item.selectedSize && item.selectedColor && " / "}
                    {item.selectedSize && `Size: ${item.selectedSize}`}
                  </p>
                  <p className="text-md font-semibold text-primary">${item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center space-x-2 shrink-0 mt-4 sm:mt-0">
                  <Button variant="ghost" size="icon" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)} disabled={item.quantity <= 1}>
                    <MinusCircle className="h-5 w-5" />
                  </Button>
                  <span className="w-10 text-center text-lg">{item.quantity}</span>
                  <Button variant="ghost" size="icon" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)} disabled={item.quantity >= item.stock}>
                    <PlusCircle className="h-5 w-5" />
                  </Button>
                </div>
                <p className="text-lg font-semibold w-full sm:w-auto text-right sm:text-left mt-2 sm:mt-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
                <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)} className="text-destructive hover:text-destructive/80 shrink-0">
                  <Trash2 className="h-5 w-5" />
                </Button>
              </CardContent>
            </Card>
          ))}
           <div className="text-right mt-6">
            <Button variant="outline" onClick={clearCart} className="text-destructive border-destructive hover:bg-destructive/10">
              Clear Cart
            </Button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="shadow-lg sticky top-24"> {/* Sticky summary for long carts */}
            <CardHeader>
              <CardTitle className="text-2xl font-headline">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Tax (8%)</span>
                <span>${estimatedTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600">FREE</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
              <div className="pt-2">
                <p className="text-xs text-muted-foreground mb-1">Have a coupon code?</p>
                <div className="flex gap-2">
                  <Input type="text" placeholder="Enter coupon" className="flex-grow" />
                  <Button variant="outline">Apply</Button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button 
                size="lg" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={handleProceedToCheckout}
                disabled={!user || cart.length === 0}
              >
                Proceed to Checkout
              </Button>
              <Link href="/products" className="w-full">
                <Button variant="outline" className="w-full">Continue Shopping</Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

