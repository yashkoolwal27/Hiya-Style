
'use client';

import Link from 'next/link';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { PackagePlus, TrendingUp, ListOrdered, Sparkles, LayoutGrid, ShieldCheck, LogOut, Home } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

type AdminSidebarProps = {
  activeView: string;
};

const AdminNavButton = ({
  viewName,
  label,
  icon,
  activeView,
  href,
}: {
  viewName?: string;
  label: string;
  icon: React.ReactNode;
  activeView?: string;
  href: string;
}) => {
  const isActive = activeView === viewName;

  return (
    <SidebarMenuItem>
      <Button
        variant={isActive ? 'default' : 'ghost'}
        className="w-full justify-start"
        asChild
      >
        <Link href={href} scroll={false} className="flex items-center gap-2">
          {icon}
          <span className="group-data-[collapsible=icon]:hidden">{label}</span>
        </Link>
      </Button>
    </SidebarMenuItem>
  );
};


export default function AdminSidebar({ activeView }: AdminSidebarProps) {
  const { logout } = useAuth();
  const { state: sidebarState } = useSidebar();

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="h-screen sticky top-0 border-r bg-card group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]"
    >
      <SidebarHeader className="p-2 flex items-center justify-between">
         <div className={`flex items-center gap-2 ${sidebarState === 'collapsed' ? 'justify-center w-full' : ''}`}>
            <ShieldCheck className={`text-primary ${sidebarState === 'collapsed' ? 'h-6 w-6' : 'h-7 w-7'}`} />
            {sidebarState === 'expanded' && (
              <h2 className="font-headline text-xl text-primary">Admin</h2>
            )}
        </div>
        {sidebarState === 'expanded' && <SidebarTrigger className="md:flex hidden data-[sidebar=trigger]" />}
      </SidebarHeader>
      <SidebarContent className="p-2 flex-grow">
        <SidebarMenu>
          <AdminNavButton
            viewName="addProduct"
            label="Add Product"
            icon={<PackagePlus />}
            activeView={activeView}
            href="/admin?view=addProduct"
          />
          <AdminNavButton
            viewName="leaderboard"
            label="Leaderboard"
            icon={<TrendingUp />}
            activeView={activeView}
            href="/admin?view=leaderboard"
          />
          <AdminNavButton
            viewName="orders"
            label="Manage Orders"
            icon={<ListOrdered />}
            activeView={activeView}
            href="/admin?view=orders"
          />
          <AdminNavButton
            label="AI Stylist Page"
            icon={<Sparkles />}
            href="/recommendations"
          />
          <AdminNavButton
            label="View Products Page"
            icon={<LayoutGrid />}
            href="/products"
          />
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <SidebarMenu>
           <SidebarMenuItem>
             <Button variant="ghost" className="w-full justify-start" asChild>
                <Link href="/" className="flex items-center gap-2">
                  <Home />
                  <span className="group-data-[collapsible=icon]:hidden">Store Home</span>
                </Link>
             </Button>
           </SidebarMenuItem>
          <SidebarMenuItem>
            <Button variant="outline" className="w-full justify-start" onClick={logout}>
              <LogOut />
              <span className="group-data-[collapsible=icon]:hidden">Logout</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
