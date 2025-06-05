
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-border mt-12">
      <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
        <div className="flex justify-center space-x-6 mb-4">
          <Link href="/about" className="hover:text-primary transition-colors">About Us</Link>
          <Link href="/support" className="hover:text-primary transition-colors">Contact</Link>
          <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
        </div>
        <p className="text-sm">
          &copy; {currentYear} Hiya Style AI. All rights reserved.
        </p>
        <p className="text-xs mt-2">
          Designed with <span className="text-accent">♥</span> for fashion lovers.
        </p>
      </div>
    </footer>
  );
}

// Placeholder pages for footer links to avoid 404s
export function AboutPage() { return <div className="container mx-auto p-4"><h1 className="text-2xl font-headline">About Us</h1><p>Information about Hiya Style AI.</p></div>; }
export function TermsPage() { return <div className="container mx-auto p-4"><h1 className="text-2xl font-headline">Terms of Service</h1><p>Our terms and conditions.</p></div>; }
export function PrivacyPage() { return <div className="container mx-auto p-4"><h1 className="text-2xl font-headline">Privacy Policy</h1><p>How we handle your data.</p></div>; }

