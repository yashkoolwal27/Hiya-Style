
import RecommendationForm from '@/components/recommendations/RecommendationForm';
import { Sparkles } from 'lucide-react';

export default function RecommendationsPage() {
  return (
    <div className="space-y-8">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <Sparkles className="mx-auto h-16 w-16 text-primary mb-4 animate-pulse" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">AI Outfit Stylist</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Tell us about your style and recent browsing, and let Hiya craft the perfect outfit for you!
        </p>
      </header>
      
      <RecommendationForm />
    </div>
  );
}
