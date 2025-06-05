
'use client';

import { useState } from 'react';
import { recommendOutfit, type RecommendOutfitInput, type RecommendOutfitOutput } from '@/ai/flows/ai-outfit-recommendation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';
import { Loader2, Wand2 } from 'lucide-react';

export default function RecommendationForm() {
  const [browsingHistory, setBrowsingHistory] = useState('');
  const [stylePreferences, setStylePreferences] = useState('');
  const [recommendations, setRecommendations] = useState<RecommendOutfitOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!browsingHistory.trim()) {
      toast({
        title: "Input Required",
        description: "Please tell us a bit about your browsing history or what you're looking for.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setRecommendations(null);
    try {
      const input: RecommendOutfitInput = { browsingHistory };
      if (stylePreferences.trim()) {
        input.stylePreferences = stylePreferences;
      }
      const result = await recommendOutfit(input);
      setRecommendations(result);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      toast({
        title: "Error",
        description: "Could not fetch recommendations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Describe Your Style</CardTitle>
          <CardDescription>
            Help our AI understand your preferences. For example: "I've been looking at red summer dresses and wide-leg pants. I like bohemian style."
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="browsingHistory" className="text-lg font-medium">
                Browsing History & Interests
              </Label>
              <Textarea
                id="browsingHistory"
                value={browsingHistory}
                onChange={(e) => setBrowsingHistory(e.target.value)}
                placeholder="e.g., Viewed: floral tops, denim skirts. Categories: casual wear. Brands: ChicStyle"
                rows={4}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="stylePreferences" className="text-lg font-medium">
                Optional Style Preferences
              </Label>
              <Textarea
                id="stylePreferences"
                value={stylePreferences}
                onChange={(e) => setStylePreferences(e.target.value)}
                placeholder="e.g., I prefer bright colors, comfortable fits, natural fabrics."
                rows={3}
                className="mt-2"
              />
            </div>
            <Button type="submit" disabled={isLoading} size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Getting Recommendations...
                </>
              ) : (
                <>
                 <Wand2 className="mr-2 h-5 w-5" /> Get AI Recommendations
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {recommendations && (
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Your AI-Curated Outfit</CardTitle>
            {recommendations.reasoning && (
                 <CardDescription>{recommendations.reasoning}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {recommendations.recommendations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.recommendations.map((item) => (
                  <Card key={item.itemId} className="overflow-hidden flex flex-col">
                    <div className="relative aspect-[3/4] w-full">
                      <Image
                        src={item.imageUrl || `https://placehold.co/600x800.png?text=${encodeURIComponent(item.itemName)}`}
                        alt={item.itemName}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint={`recommended ${item.itemName.substring(0,15)}`}
                      />
                    </div>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-headline truncate" title={item.itemName}>{item.itemName}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-sm text-muted-foreground line-clamp-3">{item.itemDescription}</p>
                    </CardContent>
                    <CardFooter>
                       {/* In a real app, itemId would link to the product page */}
                      <Button variant="outline" className="w-full" onClick={() => alert(`View details for ${item.itemName}`)}>View Item</Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No specific items recommended, but here's why: {recommendations.reasoning}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
