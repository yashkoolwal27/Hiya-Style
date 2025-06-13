
'use client';

import { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminProductUpload from '@/components/admin/sections/AdminProductUpload';
import AdminProductLeaderboard from '@/components/admin/sections/AdminProductLeaderboard';
import AdminManageOrders from '@/components/admin/sections/AdminManageOrders';
import { SidebarProvider } from '@/components/ui/sidebar'; // Import SidebarProvider

type AdminView = 'addProduct' | 'leaderboard' | 'orders';

export default function AdminPage() {
  const [activeView, setActiveView] = useState<AdminView>('addProduct');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const renderView = () => {
    switch (activeView) {
      case 'addProduct':
        return <AdminProductUpload />;
      case 'leaderboard':
        return <AdminProductLeaderboard />;
      case 'orders':
        return <AdminManageOrders />;
      default:
        return <AdminProductUpload />;
    }
  };
  
  if (!isClient) {
    // Render nothing or a loading skeleton on the server / during initial client render
    return null; 
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-background">
        <AdminSidebar activeView={activeView} setActiveView={setActiveView} />
        <main className="flex-1 p-6 space-y-8 overflow-auto">
          <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
            <ShieldCheck className="mx-auto h-16 w-16 text-primary mb-4" />
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Admin Panel</h1>
            <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
              Manage products, orders, and view site analytics.
            </p>
          </header>
          {renderView()}
        </main>
      </div>
    </SidebarProvider>
  );
}
