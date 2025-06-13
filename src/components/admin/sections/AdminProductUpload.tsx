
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
import { PackagePlus, Save, CheckCircle, ImagePlus, FolderPlus, UploadCloud, Wand2, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { categories as predefinedCategories } from '@/data/mock-data';
import { generateProductDescription, type GenerateProductDescriptionInput } from '@/ai/flows/generate-product-description-flow';

const clothingTypes = [
  "Summer Dress", "Winter Coat", "Casual T-Shirt", "Formal Blouse", "Skinny Jeans", 
  "Puffer Jacket", "Midi Skirt", "Leather Jacket", "Knit Sweater", "Tailored Trousers", 
  "Evening Gown", "Bohemian Top", "Athletic Leggings", "Business Suit", "Beach Cover-up",
  "Denim Shorts", "Hooded Sweatshirt", "Silk Camisole", "Trench Coat", "Yoga Pants",
  "Maxi Dress", "Cropped Top", "High-Waisted Pants", "Bomber Jacket", "Cardigan",
  "Jumpsuit", "Peplum Top", "Culottes", "Parka", "Blazer", "Sundress", "Tank Top",
  "Cargo Pants", "Tweed Jacket", "V-Neck Sweater", "Overall", "Romper", "Shift Dress", "Sheath Dress",
  "Pea Coat", "Anorak", "Windbreaker", "Tracksuit", "Polo Shirt", "Henley Shirt", "Flannel Shirt",
  "Chinos", "Corduroys", "Capri Pants", "Leggings", "Jeggings", "Sweatpants", "Cargo Shorts",
  "Bermuda Shorts", "Pleated Skirt", "Pencil Skirt", "A-Line Skirt", "Wrap Skirt", "Sarong"
];

const predefinedColorsList = [
  "Red", "Blue", "Green", "Black", "White", "Yellow", "Purple", "Orange", "Pink", 
  "Brown", "Gray", "Beige", "Navy", "Maroon", "Teal", "Olive", "Silver", "Gold",
  "Charcoal", "Ivory", "Cream", "Khaki", "Burgundy", "Lavender", "Turquoise", "Mustard", "Coral"
];


export default function AdminProductUpload() {
  const { toast } = useToast();
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [thumbnailPreviews, setThumbnailPreviews] = useState<string[]>([]);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedGender, setSelectedGender] = useState<string | null>(null);
  

  const [productName, setProductName] = useState<string>('');
  const [productDescription, setProductDescription] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>(predefinedCategories[0] || '');
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  useEffect(() => {
    if (clothingTypes.length > 0 && !productName) {
      setProductName(clothingTypes[0]);
    }
  }, [productName]);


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

  const handleColorSelection = (color: string) => {
    setSelectedColors(prevColors =>
      prevColors.includes(color)
        ? prevColors.filter(c => c !== color)
        : [...prevColors, color]
    );
  };

  const handleGenerateDescription = async () => {
    if (!productName) {
      toast({ title: "Missing Name", description: "Please select a product name first.", variant: "destructive" });
      return;
    }
    if (!productCategory) {
      toast({ title: "Missing Category", description: "Please select a product category.", variant: "destructive" });
      return;
    }

    setIsGeneratingDescription(true);
    try {
      const input: GenerateProductDescriptionInput = { productName, productCategory };
      const result = await generateProductDescription(input);
      setProductDescription(result.description);
      toast({ title: "Description Generated", description: "AI has drafted a product description." });
    } catch (error) {
      console.error("Error generating description:", error);
      toast({ title: "Error", description: "Could not generate description. Please try again.", variant: "destructive" });
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    let imagesToSave = [`https://placehold.co/600x800.png?text=${encodeURIComponent(productName)}`];
    if (mainImagePreview) {
      imagesToSave = [mainImagePreview, ...thumbnailPreviews.filter(thumb => thumb !== mainImagePreview)];
    }

    if (!productName) {
      toast({ title: "Submission Error", description: "Product name is required.", variant: "destructive"});
      return;
    }
    if (selectedColors.length === 0 && predefinedColorsList.length > 0) {
       toast({ title: "Submission Error", description: "At least one product color is required.", variant: "destructive"});
      return;
    }


    const newProduct: Product = {
      id: Date.now().toString(), 
      name: productName,
      description: productDescription,
      price: parseFloat(formData.get('basePrice') as string) || 0,
      stock: parseInt(formData.get('productStock') as string) || 0,
      category: productCategory,
      images: imagesToSave,
      sizes: selectedSizes,
      colors: selectedColors, 
      reviews: [], 
      mockSalesCount: 0, 
    };

    console.log("Product to add:", newProduct);
    console.log("Selected Gender:", selectedGender); // From form
    console.log("Discount:", formData.get('discountPercentage'));
    console.log("Discount Type:", formData.get('discountType'));
        
    mockProducts.unshift(newProduct); 
    
    toast({
      title: "Product Added",
      description: `Product "${newProduct.name}" has been added.`,
    });

    e.currentTarget.reset(); 
    setProductName(clothingTypes.length > 0 ? clothingTypes[0] : ''); 
    setProductDescription(''); 
    setProductCategory(predefinedCategories[0] || ''); 
    setSelectedColors([]);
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
                    <Label htmlFor="productNameSelect" className="font-medium">Name Product</Label>
                    <Select 
                      name="productNameSelect" 
                      value={productName} 
                      onValueChange={setProductName}
                      required
                    >
                      <SelectTrigger id="productNameSelect" className="mt-1">
                        <SelectValue placeholder="Select or type a product name" />
                      </SelectTrigger>
                      <SelectContent>
                        {clothingTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <div className="flex justify-between items-center">
                      <Label htmlFor="productDescription" className="font-medium">Description Product</Label>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleGenerateDescription} 
                        disabled={isGeneratingDescription || !productName || !productCategory}
                        className="text-xs"
                      >
                        {isGeneratingDescription ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Wand2 className="mr-2 h-4 w-4 text-accent" />
                        )}
                        Generate with AI
                      </Button>
                    </div>
                    <Textarea 
                      id="productDescription" 
                      name="productDescription" 
                      placeholder="e.g., Cropped puffer jacket made of technical fabric. High neck and long sleeves..." 
                      rows={5} 
                      required 
                      className="mt-1"
                      value={productDescription}
                      onChange={(e) => setProductDescription(e.target.value)} 
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl font-headline">Details</CardTitle>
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
                    <Label className="mb-2 block font-medium">Colors <span className="text-sm text-muted-foreground font-normal">(Select all applicable colors)</span></Label>
                     <div className="flex flex-wrap gap-2">
                      {predefinedColorsList.map(color => (
                        <Button
                          key={color}
                          type="button"
                          variant={selectedColors.includes(color) ? "default" : "outline"}
                          onClick={() => handleColorSelection(color)}
                          className="h-10 px-4"
                        >
                          <span className="w-3 h-3 rounded-full mr-2 border border-foreground/20" style={{ backgroundColor: color.split(' ')[0].toLowerCase() }}></span>
                          {color}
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
                        <Image src={src} alt={`Thumbnail ${index + 1}`} width={80} height={80} className="object-contain" data-ai-hint="product thumbnail"/>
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
                    <Select 
                      name="productCategory" 
                      value={productCategory}
                      onValueChange={setProductCategory} 
                      required
                    >
                      <SelectTrigger id="productCategory" className="mt-1">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(new Set(mockProducts.map(p => p.category).concat(predefinedCategories))).filter(cat => cat).map(cat => (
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
    