
'use client';

import type { MockAdminOrder } from '@/types';
import { allMockAdminOrders } from '@/data/mock-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { ListOrdered, Search, Eye } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function AdminManageOrders() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<MockAdminOrder[]>(allMockAdminOrders);

  const handleOrderStatusChange = (orderId: string, newStatus: MockAdminOrder['status']) => {
    setOrders(prevOrders => prevOrders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
    toast({
      title: "Order Status Updated",
      description: `Order ${orderId} status changed to ${newStatus}. (Mock action)`,
    });
  };
  
  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="shadow-xl w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-headline flex items-center">
          <ListOrdered className="mr-3 h-6 w-6 text-primary" /> Manage Customer Orders
        </CardTitle>
        <CardDescription>View and manage recent customer orders.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <Label htmlFor="orderSearch">Search Orders (ID, Name, Email)</Label>
          <div className="relative">
            <Input 
              id="orderSearch" 
              type="text" 
              placeholder="Search orders..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          </div>
        </div>
        {filteredOrders.length === 0 ? (
           <p className="text-muted-foreground text-center py-4">
            {searchTerm ? 'No orders match your search.' : 'No orders to display.'}
          </p>
        ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>
                    <div>{order.customerName}</div>
                    <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                  </TableCell>
                  <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                  <TableCell>${order.total.toFixed(2)}</TableCell>
                  <TableCell>
                    <Select 
                      value={order.status} 
                      onValueChange={(value: MockAdminOrder['status']) => handleOrderStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="h-8 text-xs w-[120px]">
                        <SelectValue placeholder="Set status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Shipped">Shipped</SelectItem>
                        <SelectItem value="Delivered">Delivered</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => alert(`Viewing details for order ${order.id} (mock)`)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
             {filteredOrders.length > 5 && <TableCaption>Displaying {filteredOrders.length} orders.</TableCaption>}
          </Table>
        </div>
        )}
      </CardContent>
    </Card>
  );
}
