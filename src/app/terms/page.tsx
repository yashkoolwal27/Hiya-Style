
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="space-y-8">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <FileText className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Terms of Service</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Please read these terms carefully before using Hiya Style AI.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">1. Acceptance of Terms</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>By accessing or using the Hiya Style AI website and services (collectively, the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to all of these Terms, do not use the Service.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">2. Use of the Service</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>Hiya Style AI grants you a limited, non-exclusive, non-transferable, and revocable license to use the Service for your personal, non-commercial use, subject to these Terms.</p>
          <p>You agree not to use the Service for any unlawful purpose or in any way that interrupts, damages, or impairs the service.</p>
          <p><strong>User Accounts:</strong> To access certain features, you may need to create an account. You are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">3. AI Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>The AI outfit recommendations provided by the Service are for informational and suggestive purposes only. Hiya Style AI does not guarantee the suitability or availability of recommended items. Your reliance on such information is at your own risk.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">4. Purchases</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>All purchases made through the Service are subject to our pricing, payment, and return policies, which may be updated from time to time. We strive to display accurate product information, but errors may occur. We reserve the right to correct any errors and to refuse or cancel orders if errors are found.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">5. Intellectual Property</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>All content on the Service, including text, graphics, logos, images, and software, is the property of Hiya Style AI or its licensors and is protected by copyright and other intellectual property laws.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">6. Limitation of Liability</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>To the fullest extent permitted by law, Hiya Style AI shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">7. Changes to Terms</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>Hiya Style AI reserves the right to modify these Terms at any time. We will provide notice of significant changes. Your continued use of the Service after such changes constitutes your acceptance of the new Terms.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">8. Contact Us</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>If you have any questions about these Terms, please contact us at <a href="mailto:legal@hiyastyle.ai" className="text-primary hover:underline">legal@hiyastyle.ai</a>.</p>
          <p className="text-sm">Last Updated: {new Date().toLocaleDateString()}</p>
        </CardContent>
      </Card>
    </div>
  );
}
