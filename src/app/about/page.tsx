
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Sparkles, Target } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="space-y-12">
      <header className="text-center py-12 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <Users className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">About Hiya Style AI</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-3xl mx-auto">
          Revolutionizing fashion with personalized AI-driven style discovery and a seamless shopping experience.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline text-center">Our Story</CardTitle>
        </CardHeader>
        <CardContent className="text-lg text-foreground/80 space-y-4 leading-relaxed text-center max-w-3xl mx-auto">
          <p>
            Hiya Style AI was born from a passion for fashion and a belief in the power of technology to transform how we discover and express our personal style. We noticed that while online shopping offered endless choices, it often lacked the personalized guidance of a skilled stylist. That's where Hiya comes in.
          </p>
          <p>
            Our mission is to make high-fashion accessible and personal for everyone. We combine the latest AI technology with a keen eye for trends and quality, curating a collection that's both stylish and diverse. Hiya is more than just an e-commerce platform; it's your personal AI stylist, ready to help you navigate the world of fashion and find pieces that truly reflect you.
          </p>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-3 gap-8">
        <Card className="text-center shadow-lg">
          <CardHeader>
            <Sparkles className="mx-auto h-12 w-12 text-accent mb-3" />
            <CardTitle className="text-2xl font-headline">AI-Powered Personalization</CardTitle>
          </CardHeader>
          <CardContent className="text-foreground/70">
            Our advanced AI learns your unique style preferences to offer tailored recommendations, helping you build a wardrobe you love.
          </CardContent>
        </Card>
        <Card className="text-center shadow-lg">
          <CardHeader>
            <Target className="mx-auto h-12 w-12 text-accent mb-3" />
            <CardTitle className="text-2xl font-headline">Curated Collections</CardTitle>
          </CardHeader>
          <CardContent className="text-foreground/70">
            We meticulously select high-quality, on-trend pieces from established brands and emerging designers to inspire your next look.
          </CardContent>
        </Card>
        <Card className="text-center shadow-lg">
          <CardHeader>
            <Users className="mx-auto h-12 w-12 text-accent mb-3" />
            <CardTitle className="text-2xl font-headline">Community Focused</CardTitle>
          </CardHeader>
          <CardContent className="text-foreground/70">
            Join a community of fashion enthusiasts, share your style, and get inspired. Hiya is about connecting through the love of fashion.
          </CardContent>
        </Card>
      </div>

       <Card className="shadow-xl overflow-hidden">
        <div className="grid md:grid-cols-2 items-center">
          <div className="p-8 md:p-12">
            <h2 className="text-3xl font-headline text-primary mb-4">Join the Style Revolution</h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
              At Hiya Style AI, we're constantly innovating to bring you the future of fashion. We're committed to sustainability, inclusivity, and empowering you to express your individuality with confidence.
            </p>
            <p className="text-lg text-foreground/80 leading-relaxed">
              Thank you for being part of our journey.
            </p>
          </div>
          <div className="relative h-64 md:h-full min-h-[300px]">
            <Image 
              src="https://placehold.co/800x600.png?text=Hiya+Team+Fashion" 
              alt="Hiya Style AI Team or Concept" 
              layout="fill" 
              objectFit="cover"
              data-ai-hint="fashion team"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
