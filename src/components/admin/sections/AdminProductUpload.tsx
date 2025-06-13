
'use client';

import type { Product } from '@/types';
import { mockProducts } from '@/data/mock-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from 'next/image';
import { PackagePlus, Save, CheckCircle, ImagePlus, FolderPlus, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { categories as predefinedCategories } from '@/data/mock-data'; // Using existing categories for now


export default function AdminProductUpload() {
  const { toast } = useToast();
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [thumbnailPreviews, setThumbnailPreviews] = useState<string[]>([]);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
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
        setThumbnailPreviews(prev => [result, ...prev.filter(p => p !== result)].slice(0,3));
      };
      reader.readAsDataURL(file);
    } else {
      setMainImagePreview(null);
      setThumbnailPreviews([]);
      setImageFileName(null);
    }
  };

  const handleSizeSelection = (size: string) => {
    setSelectedSizes(prevSizes =>
      prevSizes.includes(size)
        ? prevSizes.filter(s => s !== size)
        : [...prevSizes, size]
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    let imagesToSave = [`https://placehold.co/600x800.png?text=${encodeURIComponent(formData.get('productName') as string)}`];
    if (mainImagePreview) {
      imagesToSave = [mainImagePreview, ...thumbnailPreviews.filter(thumb => thumb !== mainImagePreview)];
    }


    const newProduct: Product = {
      id: Date.now().toString(), 
      name: formData.get('productName') as string,
      description: formData.get('productDescription') as string,
      price: parseFloat(formData.get('basePrice') as string) || 0,
      stock: parseInt(formData.get('productStock') as string) || 0,
      category: formData.get('productCategory') as string,
      images: imagesToSave,
      sizes: selectedSizes,
      colors: (formData.get('productColors') as string)?.split(',').map(c => c.trim()).filter(c => c) || [],
      reviews: [], 
      mockSalesCount: 0, 
    };

    console.log("Product to add:", newProduct);
    console.log("Selected Gender:", selectedGender);
    console.log("Discount:", formData.get('discountPercentage'));
    console.log("Discount Type:", formData.get('discountType'));
        
    mockProducts.unshift(newProduct); // Add to the beginning of the array for visibility
    
    toast({
      title: "Product Added",
      description: `Product "${newProduct.name}" has been added.`,
    });
    e.currentTarget.reset();
    setMainImagePreview(null);
    setThumbnailPreviews([]);
    setImageFileName(null);
    setSelectedSizes([]);
    setSelectedGender(null);
  };

  const handleSaveDraft = () => {
    toast({
      title: "Draft Saved (Mock)",
      description: "Product draft has been saved (mock action).",
    });
  }

  return (
    <Card className="shadow-xl w-full">
      <CardContent className="p-6">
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
                    <Input id="productName" name="productName" type="text" placeholder="e.g., Summer Dress, Winter Coat, Casual T-Shirt..." required className="mt-1" />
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
                    <Label className="mb-2 block font-medium">Size <span className="text-sm text-muted-foreground font-normal">(Pick Available Sizes)</span></Label>
                    <div className="flex flex-wrap gap-2">
                      {predefinedSizes.map(size => (
                        <Button
                          key={size}
                          type="button"
                          variant={selectedSizes.includes(size) ? "default" : "outline"}
                          onClick={() => handleSizeSelection(size)}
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
                      <Image src={mainImagePreview} alt="Main product preview" width={400} height={300} className="object-contain" data-ai-hint="product main"/>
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
                      if (thumbnailPreviews.length + index === 3 || (thumbnailPreviews.length === 0 && index === 0)) { 
                        return (
                          <label htmlFor="productImageFile-trigger" key={`add-${index}`} className="cursor-pointer aspect-square bg-muted/50 hover:bg-muted rounded-md flex flex-col items-center justify-center border border-dashed hover:border-primary text-primary">
                            <FolderPlus className="h-6 w-6" />
                            <span className="text-xs mt-1">Add</span>
                          </label>
                        );
                      } else if (isEmptySlot) {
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
                    <Select name="productCategory" defaultValue={mockProducts[0]?.category || predefinedCategories[0]} required>
                      <SelectTrigger id="productCategory" className="mt-1">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(mockProducts.map(p => p.category).concat(predefinedCategories))).map(cat => (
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
      </CardContent>
    </Card>
  );
}
