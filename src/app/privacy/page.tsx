
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="space-y-8">
      <header className="text-center py-8 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg shadow-lg">
        <ShieldCheck className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary">Privacy Policy</h1>
        <p className="text-lg text-foreground/80 mt-2 max-w-2xl mx-auto">
          Your privacy is important to us. This policy explains how we collect, use, and protect your information.
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">1. Information We Collect</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We collect information you provide directly to us, such as when you create an account, make a purchase, or contact customer support. This may include:</p>
          <ul className="list-disc list-inside pl-4 space-y-1">
            <li>Personal identification information (Name, email address, phone number, etc.)</li>
            <li>Billing and shipping information</li>
            <li>Browsing history and style preferences you provide for AI recommendations</li>
          </ul>
          <p>We also collect information automatically when you use our Service, such as IP address, device information, and usage data through cookies and similar technologies.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">2. How We Use Your Information</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We use your information to:</p>
          <ul className="list-disc list-inside pl-4 space-y-1">
            <li>Provide, maintain, and improve our Service</li>
            <li>Process transactions and fulfill orders</li>
            <li>Personalize your experience, including AI outfit recommendations</li>
            <li>Communicate with you about your account, orders, and promotions</li>
            <li>Respond to your inquiries and provide customer support</li>
            <li>Analyze usage to improve our Service and develop new features</li>
            <li>Prevent fraud and ensure the security of our Service</li>
          </ul>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">3. Sharing Your Information</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We do not sell your personal information. We may share your information with third-party service providers who perform services on our behalf, such as payment processing, shipping, and data analytics. These providers are obligated to protect your information.</p>
          <p>We may also share information if required by law or to protect our rights, property, or safety, or that of others.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">4. Data Security</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We implement reasonable security measures to protect your information from unauthorized access, use, or disclosure. However, no method of transmission over the Internet or electronic storage is 100% secure.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">5. Your Choices and Rights</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>You can access and update your account information through your account settings. You may also have rights to request access, correction, or deletion of your personal data, subject to applicable law.</p>
          <p>You can opt-out of promotional communications by following the unsubscribe instructions in those emails or by contacting us.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">6. Cookies and Tracking Technologies</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We use cookies and similar technologies to collect information about your browsing activities, remember your preferences, and improve your experience. You can manage your cookie preferences through your browser settings.</p>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">7. Changes to This Policy</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our Service and updating the "Last Updated" date.</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">8. Contact Us</CardTitle>
        </CardHeader>
        <CardContent className="text-foreground/70 space-y-3 leading-relaxed">
          <p>If you have any questions or concerns about this Privacy Policy or our data practices, please contact us at <a href="mailto:privacy@hiyastyle.ai" className="text-primary hover:underline">privacy@hiyastyle.ai</a>.</p>
          <p className="text-sm">Last Updated: {new Date().toLocaleDateString()}</p>
        </CardContent>
      </Card>
    </div>
  );
}
