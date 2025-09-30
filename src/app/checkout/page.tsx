
'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft, CreditCard, User, Mail, Home, Loader2, FileText, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { MockAdminOrder } from '@/types';
import { useProducts } from '@/context/ProductContext';
import { useOrders } from '@/context/OrderContext';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user, loadingAuth } = useAuth();
  const { toast } = useToast();
  const { updateProductSales } = useProducts();
  const { addOrder } = useOrders();
  const router = useRouter();

  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: user?.address || '123 Fashion Ave',
    city: 'Style City',
    state: 'NY',
    zip: '10001',
  });
  
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const estimatedTax = subtotal * 0.08; // Example 8% tax
  const total = subtotal + estimatedTax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [id]: value }));
  };

  const handlePlaceOrder = async () => {
    if (!user || cart.length === 0) {
      toast({ title: "Error", description: "Cannot place order. User not logged in or cart is empty.", variant: "destructive" });
      router.push('/cart');
      return;
    }
    
    setIsProcessing(true);

    const fullAddress = `${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zip}`;

    const newOrder: Omit<MockAdminOrder, 'id'> = {
      customerId: user.id,
      customerName: shippingInfo.name,
      customerEmail: shippingInfo.email,
      date: new Date().toISOString(),
      total: total,
      items: cart.map(item => ({ name: item.name, quantity: item.quantity })),
      status: 'Pending',
      shippingAddress: fullAddress,
    };

    try {
      await addOrder(newOrder);

      const salesUpdatePromises = cart.map(cartItem => 
        updateProductSales(cartItem.id, cartItem.quantity)
      );
      await Promise.all(salesUpdatePromises);

      clearCart();

      toast({
        title: "Order Placed Successfully!",
        description: `Your order is pending confirmation. You can view it in your account.`,
      });

      router.push('/account');
    } catch (error) {
       console.error("Failed to place order:", error);
       toast({ title: "Error", description: "Failed to place your order. Please try again.", variant: "destructive" });
       setIsProcessing(false);
    }
  };

  if (loadingAuth) {
     return (
      <div className="flex justify-center items-center h-screen w-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // This should ideally be caught by AuthGuard, but it's a good fallback.
    router.push('/account');
    return null;
  }
  
  if (cart.length === 0 && !isProcessing) {
     return (
      <div className="text-center py-20">
        <ShoppingBag className="mx-auto h-24 w-24 text-muted-foreground mb-6" />
        <h1 className="text-3xl font-headline mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">Add items to your cart before proceeding to checkout.</p>
        <Link href="/products">
          <Button size="lg">
            <ArrowLeft className="mr-2 h-5 w-5" /> Discover Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-headline font-semibold text-primary">Checkout</h1>
        <p className="text-muted-foreground mt-1">Finalize your order and provide shipping details.</p>
      </header>

      <div className="grid lg:grid-cols-5 gap-12">
        {/* Shipping and Payment Forms */}
        <div className="lg:col-span-3 space-y-8">
          <Card className="shadow-lg">
            <CardHeader><CardTitle className="flex items-center text-2xl"><User className="mr-3" /> Shipping Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><Label htmlFor="name">Full Name</Label><Input id="name" value={shippingInfo.name} onChange={handleInputChange} /></div>
                <div className="col-span-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={shippingInfo.email} onChange={handleInputChange} /></div>
              </div>
              <div><Label htmlFor="address">Address</Label><Input id="address" value={shippingInfo.address} onChange={handleInputChange} /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label htmlFor="city">City</Label><Input id="city" value={shippingInfo.city} onChange={handleInputChange} /></div>
                <div><Label htmlFor="state">State</Label><Input id="state" value={shippingInfo.state} onChange={handleInputChange} /></div>
                <div><Label htmlFor="zip">ZIP Code</Label><Input id="zip" value={shippingInfo.zip} onChange={handleInputChange} /></div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader><CardTitle className="flex items-center text-2xl"><CreditCard className="mr-3"/> Payment Details (Mock)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground bg-blue-50 p-3 rounded-md border border-blue-200">
                This is a mock payment form. No real transaction will be processed.
              </div>
               <div><Label htmlFor="card-name">Name on Card</Label><Input id="card-name" placeholder="John M. Doe" /></div>
               <div><Label htmlFor="card-number">Card Number</Label><Input id="card-number" placeholder="1234 5678 9012 3456" /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label htmlFor="expiry">Expiry</Label><Input id="expiry" placeholder="MM/YY" /></div>
                <div><Label htmlFor="cvc">CVC</Label><Input id="cvc" placeholder="123" /></div>
                <div className="flex items-end">
                    <p className="text-sm text-muted-foreground flex items-center"><Lock className="w-4 h-4 mr-1"/> Secure</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg sticky top-24">
            <CardHeader><CardTitle className="text-2xl flex items-center"><FileText className="mr-3"/> Order Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {cart.map(item => (
                  <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="flex items-center gap-4">
                    <Image src={item.images[0]} alt={item.name} width={60} height={80} className="rounded-md object-cover" />
                    <div className="flex-grow">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax (8%)</span><span>₹{estimatedTax.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="text-green-600">FREE</span></div>
                <Separator />
                <div className="flex justify-between text-xl font-bold"><span >Total</span><span className="text-primary">₹{total.toFixed(2)}</span></div>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <Button size="lg" className="w-full" onClick={handlePlaceOrder} disabled={isProcessing}>
                {isProcessing ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Placing Order...</> : 'Place Order'}
              </Button>
              <Link href="/cart" className="w-full">
                <Button variant="ghost" className="w-full text-sm">
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back to Cart
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
