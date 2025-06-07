
'use client';

import { useAuth } from '@/context/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import SignupForm from '@/components/auth/SignupForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCircle, Edit3, LogOut, ShoppingBag, Heart, Settings, FileText } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

// Define a simple interface for mock orders
interface MockOrder {
  id: string;
  date: string;
  total: number;
  items: { name: string; quantity: number }[];
  status: string;
}

export default function AccountPage() {
  const { user, logout } = useAuth();
  const [showLogin, setShowLogin] = React.useState(true);

  // Mock order data for a logged-in user
  const mockOrders: MockOrder[] = user ? [
    {
      id: 'ORD12345',
      date: '2023-10-26',
      total: 124.98,
      items: [
        { name: 'Elegant Floral Maxi Dress', quantity: 1 },
        { name: 'Silk Scarf Print', quantity: 1 },
      ],
      status: 'Delivered',
    },
    {
      id: 'ORD12346',
      date: '2023-11-15',
      total: 59.99,
      items: [{ name: 'High-Waisted Denim Jeans', quantity: 1 }],
      status: 'Shipped',
    },
  ] : [];


  if (!user) {
    return (
      <div className="flex justify-center items-start py-12 min-h-[calc(100vh-200px)]">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center">
            <UserCircle className="mx-auto h-16 w-16 text-primary mb-4" />
            <CardTitle className="text-3xl font-headline">
              {showLogin ? 'Welcome Back!' : 'Create Your Account'}
            </CardTitle>
            <CardDescription>
              {showLogin ? 'Login to access your account and orders.' : 'Sign up to enjoy personalized shopping.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showLogin ? <LoginForm /> : <SignupForm />}
            <Button variant="link" onClick={() => setShowLogin(!showLogin)} className="mt-4 w-full">
              {showLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between items-center gap-4 pb-6 border-b">
        <div>
          <h1 className="text-4xl font-headline font-semibold text-primary">My Account</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user.name}!</p>
        </div>
        <Button variant="outline" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card className="shadow-lg">
            <CardContent className="p-6 text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4 ring-2 ring-primary ring-offset-2">
                <AvatarImage src={`https://placehold.co/200x200.png?text=${user.name.charAt(0)}`} alt={user.name} data-ai-hint="profile avatar"/>
                <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-headline font-medium">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              <Button variant="outline" size="sm" className="mt-4">
                <Edit3 className="mr-2 h-4 w-4" /> Edit Profile
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center">
                <ShoppingBag className="mr-3 h-6 w-6 text-primary" /> Order History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mockOrders.length > 0 ? (
                <div className="space-y-4">
                  {mockOrders.map(order => (
                    <Card key={order.id} className="bg-muted/20 p-4 rounded-md">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-primary">Order #{order.id}</h3>
                          <p className="text-sm text-muted-foreground">Date: {order.date}</p>
                        </div>
                        <div className="text-right">
                           <p className="font-semibold">${order.total.toFixed(2)}</p>
                           <span className={`text-xs px-2 py-0.5 rounded-full ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {order.status}
                           </span>
                        </div>
                      </div>
                      <div className="mt-2 text-sm">
                        <p className="font-medium">Items:</p>
                        <ul className="list-disc list-inside text-muted-foreground">
                          {order.items.map(item => (
                            <li key={item.name}>{item.name} (x{item.quantity})</li>
                          ))}
                        </ul>
                      </div>
                       <Button variant="outline" size="sm" className="mt-3">
                        <FileText className="mr-2 h-4 w-4" /> View Details
                      </Button>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">You have no recent orders.</p>
              )}
              <Link href="/products" passHref>
                <Button variant="link" className="mt-4 px-0 text-primary">Start Shopping</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center">
                <Heart className="mr-3 h-6 w-6 text-accent" /> My Wishlist
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Your wishlist is currently empty or items will show here.</p>
              <Link href="/account/wishlist" passHref>
                <Button variant="link" className="mt-2 px-0 text-primary">View Wishlist</Button>
              </Link>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center">
                <Settings className="mr-3 h-6 w-6 text-primary" /> Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Manage your addresses, payment methods, and preferences.</p>
               <Button variant="link" className="mt-2 px-0 text-primary">Manage Settings</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
