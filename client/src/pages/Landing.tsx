import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { PricingSection } from '@/components/PricingSection';
import { Footer } from '@/components/Footer';
import { ChatbotWidget } from '@/components/ChatbotWidget';
import { useAuth } from '@/contexts/AuthContext';

export default function Landing() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar 
        variant={isAuthenticated ? "authenticated" : "landing"} 
        userRole={user?.role}
        userName={user?.username}
      />
      <main>
        <HeroSection />
        <FeaturesSection />
        <PricingSection />
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}
