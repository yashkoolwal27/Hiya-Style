
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCircle, Edit3, LogOut, ShoppingBag, Heart, Settings, FileText, Loader2, Mail, User } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import type { MockAdminOrder } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrders } from '@/context/OrderContext';
import { useToast } from '@/hooks/use-toast';
import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from '@/lib/firebase';


const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...props}>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...props} fill="currentColor">
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3h-2.5v6.8c4.56-.93 8-4.96 8-9.8z"/>
  </svg>
);


export default function AccountPage() {
  const { user, logout, signInWithGoogle, signInWithFacebook, signInWithEmail, signUpWithEmail, loadingAuth } = useAuth();
  const { orders } = useOrders();
  const { toast } = useToast();

  // Login form states
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');

  // Signup form states
  const [signupFullName, setSignupFullName] = React.useState('');
  const [signupEmail, setSignupEmail] = React.useState('');
  const [signupPassword, setSignupPassword] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [isProcessingSignup, setIsProcessingSignup] = React.useState(false);
  
  const userOrders = orders;
  
  const functions = getFunctions(app);
  const generateAndSendOtp = httpsCallable(functions, 'generateAndSendOtp');
  const verifyOtp = httpsCallable(functions, 'verifyOtp');


  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await signInWithEmail(loginEmail, loginPassword);
  };

  const handleSendOtp = async () => {
    if (!signupFullName || !signupEmail || !signupPassword) {
      toast({ title: "Missing fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    
    setIsProcessingSignup(true);
    try {
      await generateAndSendOtp({ email: signupEmail });
      toast({ title: "OTP Sent", description: `An OTP has been sent to ${signupEmail}. Please check your inbox.` });
      setOtpSent(true);
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      const description = error.message ? error.message : "Failed to send OTP. This could be due to a network issue or incomplete server configuration. Please try again later.";
      toast({
        title: "OTP Error",
        description: description,
        variant: "destructive",
      });
    } finally {
      setIsProcessingSignup(false);
    }
  };

  const handleVerifyAndCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 6) {
        toast({ title: "Invalid OTP", description: "Please enter the 6-digit OTP you received.", variant: "destructive" });
        return;
    }
    
    setIsProcessingSignup(true);
    try {
      const result: any = await verifyOtp({ email: signupEmail, otp: otp });
      if (result.data.success) {
        toast({ title: "OTP Verified", description: "Your email has been verified. Creating your account..." });
        await signUpWithEmail(signupEmail, signupPassword, signupFullName);
        setSignupFullName('');
        setSignupEmail('');
        setSignupPassword('');
        setOtp('');
        setOtpSent(false);
      } else {
        throw new Error("Invalid OTP or verification failed.");
      }
    } catch (error: any) {
        console.error("Error verifying OTP or signing up:", error);
        toast({ title: "Verification Failed", description: error.message || "The OTP is incorrect or has expired.", variant: "destructive" });
    } finally {
        setIsProcessingSignup(false);
    }
  };


  if (loadingAuth || isProcessingSignup) {
    return (
      <div className="flex justify-center items-center py-12 min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        {isProcessingSignup && <p className="ml-4 text-lg">Processing your request...</p>}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-start py-12 min-h-[calc(100vh-200px)]">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center">
            <UserCircle className="mx-auto h-16 w-16 text-primary mb-4" />
            <CardTitle className="text-3xl font-headline">
              Welcome to Hiya Style
            </CardTitle>
            <CardDescription>
              Sign in or create an account to continue.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>
              <TabsContent value="signin" className="space-y-4 pt-4">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="email-login">Email</Label>
                    <Input id="email-login" type="email" placeholder="you@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                  </div>
                  <div>
                    <Label htmlFor="password-login">Password</Label>
                    <Input id="password-login" type="password" placeholder="••••••••" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full">
                    <Mail className="mr-2 h-4 w-4" /> Sign In with Email
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="signup" className="space-y-4 pt-4">
                <form onSubmit={handleVerifyAndCreateAccount} className="space-y-6">
                  <div>
                    <Label htmlFor="name-signup">Full Name</Label>
                    <Input id="name-signup" type="text" placeholder="Your Name" value={signupFullName} onChange={(e) => setSignupFullName(e.target.value)} required disabled={otpSent} />
                  </div>
                  <div>
                    <Label htmlFor="email-signup">Email</Label>
                    <Input id="email-signup" type="email" placeholder="you@example.com" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required disabled={otpSent}/>
                  </div>
                  <div>
                    <Label htmlFor="password-signup">Password</Label>
                    <Input id="password-signup" type="password" placeholder="Create a password (min. 6 characters)" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required disabled={otpSent} />
                  </div>

                  {!otpSent ? (
                    <Button type="button" onClick={handleSendOtp} className="w-full" disabled={isProcessingSignup || !signupFullName || !signupEmail || !signupPassword}>
                      {isProcessingSignup ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                      Send OTP
                    </Button>
                  ) : (
                    <>
                      <div>
                        <Label htmlFor="otp-signup">Enter 6-Digit OTP</Label>
                        <Input id="otp-signup" type="text" placeholder="123456" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} required />
                      </div>
                      <Button type="submit" className="w-full" disabled={isProcessingSignup}>
                        {isProcessingSignup ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <User className="mr-2 h-4 w-4" />}
                        Verify & Create Account
                      </Button>
                    </>
                  )}
                </form>
              </TabsContent>
            </Tabs>
            
            <Separator className="my-6" />

            <div className="space-y-3">
              <Button onClick={signInWithGoogle} variant="outline" size="lg" className="w-full">
                <GoogleIcon className="mr-2" /> Sign in with Google
              </Button>
              <Button onClick={signInWithFacebook} variant="outline" size="lg" className="w-full text-[#1877F2] border-[#1877F2] hover:bg-[#1877F2]/10">
                <FacebookIcon className="mr-2" /> Sign in with Facebook
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Facebook Sign-In requires configuration in your Firebase console.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Logged-in user view
  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between items-center gap-4 pb-6 border-b">
        <div>
          <h1 className="text-4xl font-headline font-semibold text-primary">My Account</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user.name || user.email}! 
            {user.email && !user.emailVerified && (
              <span className="text-xs text-yellow-600 ml-2">(Email not verified)</span>
            )}
          </p>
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
                <AvatarImage src={user.photoURL || `https://placehold.co/200x200.png?text=${(user.name || user.email).charAt(0)}`} alt={user.name || user.email} data-ai-hint="profile avatar"/>
                <AvatarFallback>{(user.name || user.email).charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-headline font-medium">{user.name || 'User'}</h2>
              <p className="text-muted-foreground">{user.email}</p>
              {user.email && !user.emailVerified && (
                 <p className="text-sm text-yellow-700 mt-1">Please check your email to verify your account.</p>
              )}
              <Button variant="outline" size="sm" className="mt-4">
                <Edit3 className="mr-2 h-4 w-4" /> Edit Profile (Mock)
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
              {userOrders.length > 0 ? (
                <div className="space-y-4">
                  {userOrders.map(order => (
                    <Card key={order.id} className="bg-muted/20 p-4 rounded-md">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-primary">Order #{order.id.substring(0, 8)}...</h3>
                          <p className="text-sm text-muted-foreground">Date: {new Date(order.date).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                           <p className="font-semibold">${order.total.toFixed(2)}</p>
                           <span className={`text-xs px-2 py-0.5 rounded-full ${
                             order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                             order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                             order.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                             'bg-red-100 text-red-700' // Cancelled
                            }`}>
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
                        <FileText className="mr-2 h-4 w-4" /> View Details (Mock)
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
               <Button variant="link" className="mt-2 px-0 text-primary">Manage Settings (Mock)</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
