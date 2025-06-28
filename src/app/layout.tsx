
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AuthProvider } from '@/context/AuthContext';
import AuthGuard from '@/components/layout/AuthGuard';
import { ProductProvider } from '@/context/ProductContext';
import { OrderProvider } from '@/context/OrderContext';

export const metadata: Metadata = {
  title: 'Hiya Style',
  description: 'Your personal fashion stylist and shopping destination.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Belleza&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <AuthProvider>
          <OrderProvider>
            <ProductProvider>
              <WishlistProvider>
                <CartProvider>
                  <Navbar />
                  <AuthGuard>
                    <main className="flex-grow container mx-auto px-4 py-8">
                      {children}
                    </main>
                  </AuthGuard>
                  <Footer />
                  <Toaster />
                </CartProvider>
              </WishlistProvider>
            </ProductProvider>
          </OrderProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
