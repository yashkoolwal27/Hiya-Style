
'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminProductUpload from '@/components/admin/sections/AdminProductUpload';
import AdminProductLeaderboard from '@/components/admin/sections/AdminProductLeaderboard';
import AdminManageOrders from '@/components/admin/sections/AdminManageOrders';
import { SidebarProvider } from '@/components/ui/sidebar';

type AdminView = 'addProduct' | 'leaderboard' | 'orders';

function AdminPanelContent() {
    const searchParams = useSearchParams();
    const view = searchParams.get('view') as AdminView | null;

    // Determine the active view based on the URL, defaulting to 'addProduct'
    const activeView = (view && ['addProduct', 'leaderboard', 'orders'].includes(view)) ? view : 'addProduct';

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

    return (
        <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen bg-background">
                <AdminSidebar activeView={activeView} />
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

export default function AdminPage() {
    return (
        <Suspense fallback={
            <div className="flex justify-center items-center py-12 min-h-[calc(100vh-200px)]">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <AdminPanelContent />
        </Suspense>
    );
}
