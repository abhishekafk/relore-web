import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { LandingHero } from '../components/landing/LandingHero';
import { LandingShowcase } from '../components/landing/LandingShowcase';
import { LandingHowItWorks } from '../components/landing/LandingHowItWorks';
import { LandingAskLore } from '../components/landing/LandingAskLore';
import { LandingCategories } from '../components/landing/LandingCategories';
import { LandingFaq } from '../components/landing/LandingFaq';
import { LandingCtaBanner } from '../components/landing/LandingCtaBanner';
import { LandingFooter } from '../components/landing/LandingFooter';

export function LandingPage() {
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await signInWithGoogle();
      const pendingCode = sessionStorage.getItem('relore_pending_code');
      const target = pendingCode ? `/welcome/connect?code=${encodeURIComponent(pendingCode)}` : '/welcome/connect';
      if (localStorage.getItem('relore_mock_user')) {
        navigate(target);
      }
    } catch (err: unknown) {
      setIsLoading(false);
      setError(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-ink flex flex-col selection:bg-accent selection:text-white">
      <LandingNavbar onSignIn={handleSignIn} isLoading={isLoading} />

      {error && (
        <div className="max-w-md mx-auto mt-4 px-4 py-2 bg-[#FEE2E2] border-2 border-[#EF4444] rounded-xl text-center text-xs font-bold text-[#DC2626]">
          {error}
        </div>
      )}

      <main className="flex-1 w-full flex flex-col">
        {/* 1. Hero Section */}
        <LandingHero onSignIn={handleSignIn} isLoading={isLoading} />

        {/* 2. How It Works */}
        <LandingHowItWorks />

        {/* 3. A home for every kind of save */}
        <LandingCategories />

        {/* 4. Meet your new home for saved reels */}
        <LandingShowcase />

        {/* 5. Ask anything from your saved reels */}
        <LandingAskLore />

        {/* 6. Bottom CTA Banner */}
        <LandingCtaBanner onSignIn={handleSignIn} isLoading={isLoading} />

        {/* 8. FAQ Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 sm:py-12">
          <LandingFaq />
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
