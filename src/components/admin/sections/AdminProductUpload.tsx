
'use client';

import type { Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from 'next/image';
import { PackagePlus, Save, CheckCircle, ImagePlus, UploadCloud, Wand2, Loader2, ChevronsUpDown, Check, X } from 'lucide-react';
import { useState, useEffect, type FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { generateProductDescription } from '@/ai/flows/generate-product-description-flow';
import { storage } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { Progress } from "@/components/ui/progress";
import { useProducts } from '@/context/ProductContext';
import { useCategories } from '@/context/CategoryContext';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';


const predefinedColorsList = [
  "Red", "Blue", "Green", "Black", "White", "Yellow", "Purple", "Orange", "Pink", 
  "Brown", "Gray", "Beige", "Navy", "Maroon", "Teal", "Olive", "Silver", "Gold",
  "Charcoal", "Ivory", "Cream", "Khaki", "Burgundy", "Lavender", "Turquoise", "Mustard", "Coral"
];


export default function AdminProductUpload() {
  const { toast } = useToast();
  const { products, addProduct } = useProducts();
  const { categories, addCategory, loading: loadingCategories } = useCategories();
  
  // State for form fields
  const [productName, setProductName] = useState<string>('');
  const [productDescription, setProductDescription] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedGender, setSelectedGender] = useState<'Men' | 'Woman' | 'Unisex' | null>(null);

  // State for image handling
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  // State for async operations
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  
  // State for UI components
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  
  useEffect(() => {
    // This hook ensures a default category is selected once categories are loaded.
    // It will only set the category if one isn't already selected, preventing overrides.
    if (!loadingCategories && categories.length > 0 && !productCategory) {
      setProductCategory(categories[0].name);
    }
  }, [categories, loadingCategories, productCategory]);


  const productNames = Array.from(new Set(products.map(p => p.name)));
  const predefinedSizes = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...files]);

      const newPreviews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };


  const handleSizeSelection = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const handleColorSelection = (color: string) => {
    setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  };

  const handleGenerateDescription = async () => {
    if (!productName || !productCategory) {
      toast({ title: "Missing Information", description: "Please enter a product name and select a category first.", variant: "destructive" });
      return;
    }
    setIsGeneratingDescription(true);
    try {
      const result = await generateProductDescription({ productName, productCategory });
      setProductDescription(result.description);
      toast({ title: "Description Generated", description: "AI has drafted a product description." });
    } catch (error) {
      console.error("Error generating description:", error);
      toast({ title: "Error", description: "Could not generate description.", variant: "destructive" });
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const handleAddCategory = async () => {
    const trimmedCategoryName = newCategoryName.trim();
    if (!trimmedCategoryName) {
      toast({ title: "Category Name Required", description: "Please enter a name for the new category.", variant: "destructive"});
      return;
    }
    try {
      await addCategory(trimmedCategoryName);
      toast({ title: "Category Added", description: `Category "${trimmedCategoryName}" has been successfully added.`});
      setProductCategory(trimmedCategoryName); // Immediately select the new category
      setNewCategoryName("");
      setIsCategoryDialogOpen(false);
    } catch (error) {
       console.error("Failed to add category:", error);
       toast({ title: "Error", description: "Failed to add new category.", variant: "destructive"});
    }
  }

  const resetForm = (form: HTMLFormElement) => {
    form.reset();
    setProductName('');
    setProductDescription('');
    setProductCategory(categories[0]?.name || '');
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedGender(null);
    setImageFiles([]);
    setImagePreviews([]);
    setIsUploading(false);
    setUploadProgress(null);
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    if (!productName) {
      toast({ title: "Submission Error", description: "Product name is required.", variant: "destructive" });
      return;
    }
    if (selectedColors.length === 0) {
      toast({ title: "Submission Error", description: "At least one product color is required.", variant: "destructive" });
      return;
    }
    if (!productCategory) {
      toast({ title: "Submission Error", description: "Product category is required.", variant: "destructive" });
      return;
    }

    const processProductCreation = async (imageUrls: string[]) => {
        // Omit `id` as Firestore will generate it.
        const newProductData: Omit<Product, 'id'> = {
          name: productName,
          description: productDescription,
          price: parseFloat(formData.get('basePrice') as string) || 0,
          stock: parseInt(formData.get('productStock') as string) || 0,
          category: productCategory,
          images: imageUrls,
          sizes: selectedSizes,
          colors: selectedColors,
          gender: selectedGender,
          reviews: [],
          mockSalesCount: 0,
        };

        try {
            await addProduct(newProductData);
            toast({
                title: "Product Added",
                description: `Product "${newProductData.name}" has been added successfully.`,
            });
            resetForm(form);
        } catch (error) {
            console.error("Failed to add product:", error);
            toast({ title: "Error", description: "Failed to add product to the database.", variant: "destructive" });
        } finally {
            setIsUploading(false);
            setUploadProgress(null);
        }
    };

    if (imageFiles.length > 0) {
      setIsUploading(true);
      setUploadProgress(0);
      
      const uploadPromises = imageFiles.map(file => {
          const filePath = `product-images/${Date.now()}-${file.name}`;
          const storageRef = ref(storage, filePath);
          const uploadTask = uploadBytesResumable(storageRef, file);

          return new Promise<string>((resolve, reject) => {
              uploadTask.on('state_changed',
                (snapshot) => {
                   // Can be enhanced to show progress per file
                },
                (error) => {
                  console.error("Upload failed for a file:", error);
                  reject(error);
                },
                async () => {
                  const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                  resolve(downloadURL);
                }
              );
          });
      });

      try {
        const imageUrls = await Promise.all(uploadPromises);
        setUploadProgress(100);
        await processProductCreation(imageUrls);
      } catch (error) {
         toast({ title: "Image Upload Failed", description: "One or more images failed to upload. Please try again.", variant: "destructive" });
         setIsUploading(false);
         setUploadProgress(null);
      }

    } else {
      const placeholderUrl = `https://placehold.co/600x800.png?text=${encodeURIComponent(productName)}`;
      await processProductCreation([placeholderUrl]);
    }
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
              <Button type="button" variant="outline" onClick={handleSaveDraft} disabled={isUploading}>
                <Save className="mr-2 h-4 w-4" /> Save Draft
              </Button>
              <Button type="submit" disabled={isUploading || isGeneratingDescription}>
                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                {isUploading ? 'Uploading...' : 'Add Product'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-md">
                <CardHeader><CardTitle className="text-xl font-headline">General Information</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="productName" className="font-medium">Product Name</Label>
                    <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={isComboboxOpen}
                                className="w-full justify-between mt-1 font-normal"
                            >
                                {productName || "Select or type product name..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0" style={{ width: 'var(--radix-popover-trigger-width)' }}>
                            <Command>
                                <CommandInput
                                    placeholder="Search product name..."
                                    value={productName}
                                    onValueChange={setProductName}
                                />
                                <CommandList>
                                    <CommandEmpty>No product found. Type to create a new one.</CommandEmpty>
                                    <CommandGroup>
                                        {productNames.map((name) => (
                                            <CommandItem
                                                key={name}
                                                value={name}
                                                onSelect={(currentValue) => {
                                                    setProductName(currentValue === productName ? "" : currentValue);
                                                    setIsComboboxOpen(false);
                                                }}
                                            >
                                                <Check
                                                    className={cn("mr-2 h-4 w-4", productName === name ? "opacity-100" : "opacity-0")}
                                                />
                                                {name}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <div className="flex justify-between items-center">
                      <Label htmlFor="productDescription" className="font-medium">Description</Label>
                      <Button type="button" variant="ghost" size="sm" onClick={handleGenerateDescription} disabled={isGeneratingDescription || !productName || !productCategory} className="text-xs">
                        {isGeneratingDescription ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4 text-accent" />}
                        Generate with AI
                      </Button>
                    </div>
                    <Textarea id="productDescription" name="productDescription" placeholder="e.g., Cropped puffer jacket made of technical fabric..." rows={5} required className="mt-1" value={productDescription} onChange={(e) => setProductDescription(e.target.value)} />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader><CardTitle className="text-xl font-headline">Details</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                   <div>
                    <Label className="mb-2 block font-medium">Size <span className="text-sm text-muted-foreground font-normal">(Pick Available Sizes)</span></Label>
                    <div className="flex flex-wrap gap-2">
                      {predefinedSizes.map(size => (
                        <Button key={size} type="button" variant={selectedSizes.includes(size) ? "default" : "outline"} onClick={() => handleSizeSelection(size)} className="min-w-[45px] h-10">
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="mb-2 block font-medium">Colors <span className="text-sm text-muted-foreground font-normal">(Select all applicable colors)</span></Label>
                     <div className="flex flex-wrap gap-2">
                      {predefinedColorsList.map(color => (
                        <Button key={color} type="button" variant={selectedColors.includes(color) ? "default" : "outline"} onClick={() => handleColorSelection(color)} className="h-10 px-4">
                          <span className="w-3 h-3 rounded-full mr-2 border border-foreground/20" style={{ backgroundColor: color.split(' ')[0].toLowerCase() }}></span>
                          {color}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="mb-2 block font-medium">Gender <span className="text-sm text-muted-foreground font-normal">(Pick Available Gender)</span></Label>
                    <RadioGroup name="productGender" onValueChange={(value) => setSelectedGender(value as any)} value={selectedGender || ""} className="flex gap-4 items-center">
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
                <CardHeader><CardTitle className="text-xl font-headline">Pricing And Stock</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  <div><Label htmlFor="basePrice" className="font-medium">Base Pricing</Label><Input id="basePrice" name="basePrice" type="number" step="0.01" placeholder="₹3999" required className="mt-1" /></div>
                  <div><Label htmlFor="productStock" className="font-medium">Stock</Label><Input id="productStock" name="productStock" type="number" placeholder="77" required className="mt-1" /></div>
                  <div><Label htmlFor="discountPercentage" className="font-medium">Discount</Label><Input id="discountPercentage" name="discountPercentage" type="text" placeholder="10%" className="mt-1" /></div>
                  <div>
                    <Label htmlFor="discountType" className="font-medium">Discount Type</Label>
                    <Select name="discountType">
                      <SelectTrigger id="discountType" className="mt-1"><SelectValue placeholder="Select discount type" /></SelectTrigger>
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
                <CardHeader><CardTitle className="text-xl font-headline flex items-center"><UploadCloud className="mr-2 h-5 w-5" /> Upload Images</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <label htmlFor="productImageFile-trigger" className="cursor-pointer">
                    <div className="aspect-[4/3] w-full bg-muted rounded-md flex items-center justify-center border-2 border-dashed hover:border-primary transition-colors">
                        <div className="text-center text-muted-foreground p-4">
                          <ImagePlus className="h-12 w-12 mx-auto" />
                          <p className="mt-2 text-sm">Click to add product images</p>
                          <p className="text-xs text-muted-foreground/80">(More than one can be selected)</p>
                        </div>
                    </div>
                  </label>
                  <Input id="productImageFile-trigger" name="productImageFile" type="file" accept="image/jpeg,image/jpg,image/png" onChange={handleImageChange} className="hidden" multiple />
                  
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative group">
                                <Image src={preview} alt={`Preview ${index + 1}`} width={100} height={100} className="rounded-md object-cover w-full aspect-square" data-ai-hint="product preview"/>
                                <Button type="button" size="icon" variant="destructive" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index)}>
                                    <X className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))}
                    </div>
                  )}

                  {isUploading && uploadProgress !== null && (
                    <div className="space-y-1 pt-2">
                        <Label className="text-sm text-muted-foreground">Uploading: {Math.round(uploadProgress)}%</Label>
                        <Progress value={uploadProgress} className="w-full h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader><CardTitle className="text-xl font-headline">Category</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                   <AlertDialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                      <div>
                        <Label htmlFor="productCategory" className="font-medium">Product Category</Label>
                        <Select 
                          name="productCategory" 
                          value={productCategory} 
                          onValueChange={(value) => {
                              if (value === 'add-new-category') {
                                  setIsCategoryDialogOpen(true);
                              } else {
                                  setProductCategory(value);
                              }
                          }}
                          required
                        >
                          <SelectTrigger id="productCategory" className="mt-1" disabled={loadingCategories}>
                            <SelectValue placeholder={loadingCategories ? "Loading..." : "Select a category"} />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                            ))}
                             <SelectItem value="add-new-category" className="text-primary hover:bg-primary/10">Add New...</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Add a New Category</AlertDialogTitle>
                          <AlertDialogDescription>
                            Enter the name for the new product category you want to create.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-2">
                            <Label htmlFor="new-category-name" className="sr-only">New Category Name</Label>
                            <Input 
                              id="new-category-name"
                              value={newCategoryName}
                              onChange={(e) => setNewCategoryName(e.target.value)}
                              placeholder="e.g., Winter Wear"
                            />
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel onClick={() => setProductCategory(categories[0]?.name || '')}>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleAddCategory}>Add Category</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                   </AlertDialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
