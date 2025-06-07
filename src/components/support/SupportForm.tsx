
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";

export default function SupportForm() {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would handle form submission here (e.g., API call)
    toast({
      title: "Message Sent (Mock)",
      description: "Thank you for your message! We'll get back to you soon.",
    });
    // Optionally, reset the form
    if (e.target instanceof HTMLFormElement) {
      e.target.reset();
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <Label htmlFor="name">Your Name</Label>
        <Input id="name" type="text" placeholder="John Doe" required />
      </div>
      <div>
        <Label htmlFor="email">Your Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" required />
      </div>
      <div>
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" type="text" placeholder="Order Inquiry" required />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" placeholder="How can we help you?" rows={5} required />
      </div>
      <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
        Send Message
      </Button>
    </form>
  );
}
