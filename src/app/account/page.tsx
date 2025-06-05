
'use client';

import { useAuth } from '@/context/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import SignupForm from '@/components/auth/SignupForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCircle, Edit3, LogOut, ShoppingBag, Heart, Settings } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

export default function AccountPage() {
  const { user, logout } = useAuth();
  const [showLogin, setShowLogin] = React.useState(true);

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
                <AvatarImage src={`https://placehold.co/200x200.png?text=${user.name.charAt(0)}`} alt={user.name} data-ai-hint="profile avatar" />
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
              <p className="text-muted-foreground">You have no recent orders.</p>
              {/* Placeholder for order list */}
              <Link href="/products" passHref>
                <Button variant="link" className="mt-2 px-0 text-primary">Start Shopping</Button>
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
              {/* Placeholder for settings links */}
               <Button variant="link" className="mt-2 px-0 text-primary">Manage Settings</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
