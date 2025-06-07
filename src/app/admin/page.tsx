
'use client';

import type { Product, MockAdminOrder } from '@/types';
import { mockProducts, allMockAdminOrders } from '@/data/mock-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import Image from 'next/image';
import Link from 'next/link';
import { TrendingUp, Award, Package, UploadCloud, ListOrdered, Edit, Trash2, Search, ShieldCheck, Eye } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

// Mock Product Upload Form Component
function ProductUploadForm() {
  const { toast } = useToast();
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedImagePreview(null);
      setImageFileName(null);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newProduct: Product = {
      id: Date.now().toString(), // Simple unique ID for mock
      name: formData.get('productName') as string,
      description: formData.get('productDescription') as string,
      price: parseFloat(formData.get('productPrice') as string) || 0,
      stock: parseInt(formData.get('productStock') as string) || 0,
      category: formData.get('productCategory') as string,
      images: selectedImagePreview ? [selectedImagePreview] : [`https://placehold.co/600x800.png?text=${encodeURIComponent(formData.get('productName') as string)}`],
      sizes: (formData.get('productSizes') as string)?.split(',').map(s => s.trim()).filter(s => s) || [],
      colors: (formData.get('productColors') as string)?.split(',').map(c => c.trim()).filter(c => c) || [],
      reviews: [], // New products start with no reviews
      mockSalesCount: 0, // New products start with 0 sales
    };

    mockProducts.push(newProduct); // Add to the global mockProducts array
    
    let toastDescription = `Product "${newProduct.name}" has been added to the catalog (session only).`;
    if (imageFileName) {
      toastDescription += ` Image "${imageFileName}" was noted.`;
    }
    toastDescription += ` You should now see it on the Products page (you might need to navigate there if not already).`;
    
    toast({
      title: "Product Added (Mock)",
      description: toastDescription,
    });
    e.currentTarget.reset();
    setSelectedImagePreview(null);
    setImageFileName(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="productName">Product Name</Label>
        <Input id="productName" name="productName" type="text" placeholder="e.g., Summer Breeze Dress" required />
      </div>
      <div>
        <Label htmlFor="productDescription">Description</Label>
        <Textarea id="productDescription" name="productDescription" placeholder="Describe the product..." required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="productPrice">Price ($)</Label>
          <Input id="productPrice" name="productPrice" type="number" step="0.01" placeholder="e.g., 49.99" required />
        </div>
        <div>
          <Label htmlFor="productStock">Stock</Label>
          <Input id="productStock" name="productStock" type="number" placeholder="e.g., 100" required />
        </div>
      </div>
      <div>
        <Label htmlFor="productCategory">Category</Label>
        <Select name="productCategory" defaultValue={mockProducts[0]?.category || "Dresses"} required>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {Array.from(new Set(mockProducts.map(p => p.category))).map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
             <SelectItem value="NewCollection">New Category</SelectItem>
          </SelectContent>
        </Select>
      </div>
       <div>
        <Label htmlFor="productSizes">Sizes (comma-separated)</Label>
        <Input id="productSizes" name="productSizes" type="text" placeholder="e.g., S, M, L, XL" />
      </div>
      <div>
        <Label htmlFor="productColors">Colors (comma-separated)</Label>
        <Input id="productColors" name="productColors" type="text" placeholder="e.g., Red, Blue, Green" />
      </div>
      <div>
        <Label htmlFor="productImageFile">Product Image (JPG)</Label>
        <Input id="productImageFile" name="productImageFile" type="file" accept="image/jpeg,image/jpg" onChange={handleImageChange} />
      </div>
      {selectedImagePreview && (
        <div className="mt-4">
          <Label>Image Preview:</Label>
          <Image 
            src={selectedImagePreview} 
            alt="Product image preview" 
            width={200} 
            height={200} 
            className="rounded-md object-contain border mt-1" 
            data-ai-hint="product preview"
          />
        </div>
      )}
      <Button type="submit" className="w-full">
        <UploadCloud className="mr-2 h-4 w-4" /> Upload Product
      </Button>
    </form>
  );
}


export default function AdminPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<MockAdminOrder[]>(allMockAdminOrders);
  // Use a state for products if you need the admin page to react to product additions immediately
  // For now, leaderboard will read from the mutated mockProducts directly.
  // const [productsData, setProductsData] = useState<Product[]>(mockProducts);

  const sortedProductsBySales = [...mockProducts] // Read from the potentially mutated mockProducts
    .filter(p => p.mockSalesCount && p.mockSalesCount > 0)
    .sort((a, b) => (b.mockSalesCount || 0) - (a.mockSalesCount || 0))
    .slice(0, 10); 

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
    <div className="space-y-12">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <ShieldCheck className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Admin Panel</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Manage products, orders, and view site analytics.
        </p>
      </header>

      {/* Product Leaderboard Section */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <TrendingUp className="mr-3 h-6 w-6 text-primary" /> Product Leaderboard (Top Sellers)
          </CardTitle>
          <CardDescription>Most popular items based on mock sales data. Updates after product addition may require page refresh.</CardDescription>
        </CardHeader>
        <CardContent>
          {sortedProductsBySales.length === 0 ? (
            <p className="text-muted-foreground">No sales data available for leaderboard.</p>
          ) : (
            <div className="space-y-4">
              {sortedProductsBySales.map((product, index) => (
                <div key={product.id} className="flex items-center gap-4 p-3 bg-muted/30 rounded-md hover:bg-muted/50 transition-colors">
                  <Award className={`h-8 w-8 shrink-0 ${
                    index === 0 ? 'text-yellow-400' : 
                    index === 1 ? 'text-gray-400' : 
                    index === 2 ? 'text-yellow-600' : 
                    'text-primary/60'
                  }`} />
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={50}
                    height={60}
                    className="rounded-md object-cover aspect-[3/4]"
                    data-ai-hint={`${product.category} ${product.colors[0] || ''}`}
                  />
                  <div className="flex-grow">
                    <Link href={`/products/${product.id}`} className="font-medium hover:text-primary">{product.name}</Link>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-accent">{product.mockSalesCount} sold</p>
                    <p className="text-sm text-muted-foreground">${product.price.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manage Customer Orders Section */}
      <Card className="shadow-xl">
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

      {/* Product Upload Section */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <Package className="mr-3 h-6 w-6 text-primary" /> Add New Product
          </CardTitle>
          <CardDescription>Fill in the details to add a new product to the catalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductUploadForm />
        </CardContent>
      </Card>

    </div>
  );
}
    
