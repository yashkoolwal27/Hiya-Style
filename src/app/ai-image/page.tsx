'use client';

import { useState } from 'react';
import { generateImage } from '@/ai/flows/generate-image-flow';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';
import { Loader2, Image as ImageIcon } from 'lucide-react';

export default function AiImagePage() {
  const [prompt, setPrompt] = useState('a model wearing a futuristic silver dress on a runway in Paris');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter a prompt to generate an image.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setGeneratedImage(null);
    try {
      const result = await generateImage(prompt);
      setGeneratedImage(result);
      toast({ title: "Image Generated", description: "Your image has been created successfully." });
    } catch (error) {
      console.error("Error generating image:", error);
      toast({
        title: "Error",
        description: "Could not generate the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <ImageIcon className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">AI Image Generator</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Create unique fashion concepts. Describe an outfit, a model, or a scene, and let our AI bring it to life.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Image Prompt</CardTitle>
            <CardDescription>
              Be descriptive for the best results. Include details about clothing, style, setting, and lighting.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="prompt" className="font-medium">
                    Your Vision
                  </Label>
                  <Textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., A stylish woman in a red coat walking through a rainy London street at night."
                    rows={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} size="lg" className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    Generate Image
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Generated Image</CardTitle>
            <CardDescription>Your generated image will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center aspect-square bg-muted/50 rounded-md">
            {isLoading && (
              <div className="text-center text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin mb-4" />
                <p>Generating, this may take a moment...</p>
              </div>
            )}
            {!isLoading && generatedImage && (
              <Image
                src={generatedImage}
                alt="AI generated image"
                width={512}
                height={512}
                className="rounded-md object-contain max-w-full max-h-full"
              />
            )}
            {!isLoading && !generatedImage && (
              <div className="text-center text-muted-foreground">
                <ImageIcon className="h-16 w-16" />
                <p className="mt-2">Your image will be displayed here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
