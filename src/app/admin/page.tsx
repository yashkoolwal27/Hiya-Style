
'use client';

import type { Product, MockAdminOrder } from '@/types';
import { mockProducts, allMockAdminOrders } from '@/data/mock-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import Image from 'next/image';
import Link from 'next/link';
import { TrendingUp, Award, Package, UploadCloud, ListOrdered, Edit, Trash2, Search, ShieldCheck, Eye, PackagePlus, Save, CheckCircle, ImagePlus, FolderPlus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

// Mock Product Upload Form Component
function ProductUploadForm() {
  const { toast } = useToast();
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [thumbnailPreviews, setThumbnailPreviews] = useState<string[]>([]);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedGender, setSelectedGender] = useState<string | null>(null);

  const predefinedSizes = ["XS", "S", "M", "L", "XL", "XXL"];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setMainImagePreview(result);
        // Add to thumbnails, keeping a max of 3 other previews
        // The first thumbnail will be the main image itself.
        setThumbnailPreviews(prev => [result, ...prev.filter(p => p !== result)].slice(0,3));
      };
      reader.readAsDataURL(file);
    } else {
      setMainImagePreview(null);
      setThumbnailPreviews([]);
      setImageFileName(null);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    let imagesToSave = [`https://placehold.co/600x800.png?text=${encodeURIComponent(formData.get('productName') as string)}`];
    if (mainImagePreview) {
      imagesToSave = [mainImagePreview, ...thumbnailPreviews.filter(thumb => thumb !== mainImagePreview && thumb !== mainImagePreview)]; // Ensure unique images
      if (imagesToSave.length === 0) imagesToSave.push(mainImagePreview); // if main was the only one
    }


    const newProduct: Product = {
      id: Date.now().toString(), 
      name: formData.get('productName') as string,
      description: formData.get('productDescription') as string,
      price: parseFloat(formData.get('basePrice') as string) || 0,
      stock: parseInt(formData.get('productStock') as string) || 0,
      category: formData.get('productCategory') as string,
      images: imagesToSave,
      sizes: selectedSize ? [selectedSize] : (formData.get('productSizesOld') as string)?.split(',').map(s => s.trim()).filter(s => s) || [],
      colors: (formData.get('productColors') as string)?.split(',').map(c => c.trim()).filter(c => c) || [],
      reviews: [], 
      mockSalesCount: 0, 
    };

    console.log("Selected Gender:", selectedGender);
    console.log("Discount:", formData.get('discountPercentage'));
    console.log("Discount Type:", formData.get('discountType'));
    
    mockProducts.push(newProduct); 
    
    toast({
      title: "Product Added",
      description: `Product "${newProduct.name}" has been added.`,
    });
    e.currentTarget.reset();
    setMainImagePreview(null);
    setThumbnailPreviews([]);
    setImageFileName(null);
    setSelectedSize(null);
    setSelectedGender(null);
  };

  const handleSaveDraft = () => {
    toast({
      title: "Draft Saved (Mock)",
      description: "Product draft has been saved (mock action).",
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
        <h2 className="text-2xl font-headline flex items-center text-foreground">
          <PackagePlus className="mr-3 h-7 w-7 text-primary" /> Add New Product
        </h2>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={handleSaveDraft}>
            <Save className="mr-2 h-4 w-4" /> Save Draft
          </Button>
          <Button type="submit">
            <CheckCircle className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-headline">General Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="productName" className="font-medium">Name Product</Label>
                <Input id="productName" name="productName" type="text" placeholder="e.g., Puffer Jacket With Pocket Detail" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="productDescription" className="font-medium">Description Product</Label>
                <Textarea id="productDescription" name="productDescription" placeholder="Cropped puffer jacket made of technical fabric. High neck and long sleeves..." rows={5} required className="mt-1" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Size & Gender</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="mb-2 block font-medium">Size <span className="text-sm text-muted-foreground font-normal">(Pick Available Size)</span></Label>
                <div className="flex flex-wrap gap-2">
                  {predefinedSizes.map(size => (
                    <Button
                      key={size}
                      type="button"
                      variant={selectedSize === size ? "default" : "outline"}
                      onClick={() => setSelectedSize(size)}
                      className="min-w-[45px] h-10"
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="mb-2 block font-medium">Gender <span className="text-sm text-muted-foreground font-normal">(Pick Available Gender)</span></Label>
                <RadioGroup name="productGender" onValueChange={setSelectedGender} value={selectedGender || ""} className="flex gap-4 items-center">
                  {['Men', 'Woman', 'Unisex'].map(gender => (
                    <div key={gender} className="flex items-center space-x-2">
                      <RadioGroupItem value={gender} id={`gender${gender}`} />
                      <Label htmlFor={`gender${gender}`} className="font-normal cursor-pointer">{gender}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <Input type="hidden" name="productSizesOld" /> {/* For legacy data or if no button size is selected */}
            </CardContent>
          </Card>
          
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Pricing And Stock</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <Label htmlFor="basePrice" className="font-medium">Base Pricing</Label>
                <Input id="basePrice" name="basePrice" type="number" step="0.01" placeholder="$47.55" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="productStock" className="font-medium">Stock</Label>
                <Input id="productStock" name="productStock" type="number" placeholder="77" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="discountPercentage" className="font-medium">Discount</Label>
                <Input id="discountPercentage" name="discountPercentage" type="text" placeholder="10%" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="discountType" className="font-medium">Discount Type</Label>
                <Select name="discountType">
                  <SelectTrigger id="discountType" className="mt-1">
                    <SelectValue placeholder="Select discount type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="percentage">Percentage Off</SelectItem>
                    <SelectItem value="fixed">Fixed Amount Off</SelectItem>
                    <SelectItem value="new_year_discount">Chinese New Year Discount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
          
           <div className="hidden"> {/* Old color input - keep data flow if needed, but not in UI */}
              <Label htmlFor="productColors">Colors (comma-separated)</Label>
              <Input id="productColors" name="productColors" type="text" placeholder="e.g., Red, Blue, Green" />
            </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-headline flex items-center">
                <UploadCloud className="mr-2 h-5 w-5" /> Upload Img
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="aspect-[4/3] w-full bg-muted rounded-md flex items-center justify-center overflow-hidden border border-dashed">
                {mainImagePreview ? (
                  <Image src={mainImagePreview} alt="Main product preview" width={400} height={300} className="object-contain" data-ai-hint="product main" />
                ) : (
                  <div className="text-center text-muted-foreground p-4">
                    <ImagePlus className="h-16 w-16 mx-auto" />
                    <p className="mt-2 text-sm">Image Preview</p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {thumbnailPreviews.map((src, index) => (
                  <div key={index} className="aspect-square bg-muted rounded-md flex items-center justify-center overflow-hidden border hover:border-primary cursor-pointer" onClick={() => setMainImagePreview(src)}>
                    <Image src={src} alt={`Thumbnail ${index + 1}`} width={80} height={80} className="object-contain" data-ai-hint="product thumbnail" />
                  </div>
                ))}
                {[...Array(Math.max(0, 4 - thumbnailPreviews.length))].map((_, index) => {
                  const isEmptySlot = thumbnailPreviews.length + index < 4;
                  if (thumbnailPreviews.length + index === 3 || (thumbnailPreviews.length === 0 && index === 0)) { // The slot to become the "add" button
                    return (
                      <label htmlFor="productImageFile-trigger" key={`add-${index}`} className="cursor-pointer aspect-square bg-muted/50 hover:bg-muted rounded-md flex flex-col items-center justify-center border border-dashed hover:border-primary text-primary">
                        <FolderPlus className="h-6 w-6" />
                        <span className="text-xs mt-1">Add</span>
                      </label>
                    );
                  } else if (isEmptySlot) { // Empty placeholder slots
                     return (
                      <div key={`empty-${index}`} className="aspect-square bg-muted/30 rounded-md flex items-center justify-center border">
                          <ImagePlus className="h-6 w-6 text-muted-foreground/30" />
                      </div> 
                     );
                  }
                  return null;
                })}
              </div>
              <div>
                <Input id="productImageFile-trigger" name="productImageFile" type="file" accept="image/jpeg,image/jpg,image/png" onChange={handleImageChange} className="hidden" />
                {imageFileName && <p className="text-xs text-muted-foreground mt-2">Selected: {imageFileName}</p>}
                 <Button type="button" variant="link" className="text-xs p-0 h-auto mt-1" onClick={() => document.getElementById('productImageFile-trigger')?.click()}>
                    {mainImagePreview ? 'Change main image' : 'Upload main image'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Category</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="productCategory" className="font-medium">Product Category</Label>
                <Select name="productCategory" defaultValue={mockProducts[0]?.category || categories[0]} required>
                  <SelectTrigger id="productCategory" className="mt-1">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(new Set(mockProducts.map(p => p.category).concat(categories))).map(cat => ( // Ensure all predefined categories are available
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="button" variant="outline" className="w-full" onClick={() => toast({ title: "Add Category (Mock)", description: "This functionality is not yet implemented."})}>
                Add Category
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

const categories = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories", "Footwear", "NewCollection"]; // Make sure this is defined if used in category select

export default function AdminPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState<MockAdminOrder[]>(allMockAdminOrders);

  const sortedProductsBySales = [...mockProducts] 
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

      {/* Product Upload Section - New Layout */}
      <Card className="shadow-xl">
        <CardContent className="p-6"> {/* Remove CardHeader to match design which has title+buttons inside form */}
          <ProductUploadForm />
        </CardContent>
      </Card>


      {/* Product Leaderboard Section */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center">
            <TrendingUp className="mr-3 h-6 w-6 text-primary" /> Product Leaderboard (Top Sellers)
          </CardTitle>
          <CardDescription>Most popular items based on mock sales data.</CardDescription>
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
    </div>
  );
}
    
