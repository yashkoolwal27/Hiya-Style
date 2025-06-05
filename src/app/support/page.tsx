
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Phone, Mail, MapPin, HelpCircle } from 'lucide-react';

export default function SupportPage() {
  const faqs = [
    {
      question: "How do I track my order?",
      answer: "Once your order is shipped, you will receive an email with a tracking number and a link to the carrier's website. You can also track your order from your account page under 'Order History'."
    },
    {
      question: "What is your return policy?",
      answer: "We accept returns within 30 days of delivery for most items in new, unworn condition with original tags attached. Please visit our Returns & Exchanges page for detailed information and to initiate a return."
    },
    {
      question: "How does the AI Outfit Recommendation work?",
      answer: "Our AI stylist analyzes your browsing history (viewed items, categories, brands) and any style preferences you provide to suggest clothing items that match your taste and create cohesive outfits."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept major credit cards (Visa, MasterCard, American Express), PayPal, and other secure payment gateways. All transactions are encrypted for your security."
    },
    {
      question: "How can I update my account information?",
      answer: "You can update your profile information, shipping addresses, and payment methods by logging into your account and navigating to the 'Account Settings' section."
    }
  ];

  return (
    <div className="space-y-12">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <HelpCircle className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Customer Support</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          We're here to help! Find answers to common questions or get in touch with our support team.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Frequently Asked Questions (FAQs)</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger className="text-lg hover:text-primary text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-base text-foreground/80 whitespace-pre-line">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Contact Us</CardTitle>
            <CardDescription>If you can't find an answer in our FAQs, feel free to reach out.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-primary" />
              <div>
                <h3 className="font-medium">Email Support</h3>
                <a href="mailto:support@hiyastyle.ai" className="text-primary hover:underline">support@hiyastyle.ai</a>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-6 w-6 text-primary" />
              <div>
                <h3 className="font-medium">Phone Support</h3>
                <p className="text-muted-foreground">(Mon-Fri, 9 AM - 6 PM EST)</p>
                <a href="tel:+1234567890" className="text-primary hover:underline">+1 (234) 567-890</a>
              </div>
            </div>
             <div className="flex items-center gap-3">
              <MapPin className="h-6 w-6 text-primary" />
              <div>
                <h3 className="font-medium">Our Office</h3>
                <p className="text-muted-foreground">123 Fashion Ave, Style City, NY 10001</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Send Us a Message</CardTitle>
            <CardDescription>We'll get back to you as soon as possible.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert("Message sent (mock)!"); }}>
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
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Send Message</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

