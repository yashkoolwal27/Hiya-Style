
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from "@/hooks/use-toast";
import { UploadCloud } from 'lucide-react';
import { categories as mockCategories } from '@/data/mock-data'; // Using existing categories for now

export default function ProductUploadForm() {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData = {
      name: formData.get('productName'),
      description: formData.get('productDescription'),
      price: formData.get('productPrice'),
      stock: formData.get('productStock'),
      category: formData.get('productCategory'),
      images: (formData.get('productImages') as string)?.split(',').map(url => url.trim()).filter(url => url),
      // Add sizes, colors etc. as needed
    };

    console.log("Mock Product Upload Data:", productData); // Log for dev purposes

    toast({
      title: "Product Upload (Mock)",
      description: `Product "${productData.name}" would be uploaded with the provided details. This is a mock action.`,
    });
    e.currentTarget.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="productName-admin">Product Name</Label>
        <Input id="productName-admin" name="productName" type="text" placeholder="e.g., Urban Explorer Backpack" required />
      </div>
      <div>
        <Label htmlFor="productDescription-admin">Description</Label>
        <Textarea id="productDescription-admin" name="productDescription" placeholder="Detailed description of the product..." rows={4} required />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="productPrice-admin">Price ($)</Label>
          <Input id="productPrice-admin" name="productPrice" type="number" step="0.01" placeholder="e.g., 79.99" required />
        </div>
        <div>
          <Label htmlFor="productStock-admin">Stock Quantity</Label>
          <Input id="productStock-admin" name="productStock" type="number" placeholder="e.g., 50" required />
        </div>
      </div>
      <div>
        <Label htmlFor="productCategory-admin">Category</Label>
        <Select name="productCategory" required>
          <SelectTrigger id="productCategory-admin">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {mockCategories.map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
            <SelectItem value="NewCategory">Other (Specify if needed)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="productSizes-admin">Sizes (comma-separated)</Label>
        <Input id="productSizes-admin" name="productSizes" type="text" placeholder="e.g., S, M, L, XL" />
      </div>
      <div>
        <Label htmlFor="productColors-admin">Colors (comma-separated, e.g., Red,Blue,Green)</Label>
        <Input id="productColors-admin" name="productColors" type="text" placeholder="e.g., Midnight Black, Forest Green" />
      </div>
      <div>
        <Label htmlFor="productImages-admin">Image URLs (comma-separated)</Label>
        <Input id="productImages-admin" name="productImages" type="text" placeholder="https://placehold.co/600x800.png, https://placehold.co/600x800.png" />
      </div>
      <Button type="submit" className="w-full sm:w-auto" size="lg">
        <UploadCloud className="mr-2 h-5 w-5" /> Add Product to Catalog
      </Button>
    </form>
  );
}
