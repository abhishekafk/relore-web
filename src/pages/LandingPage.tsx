import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { LandingHero } from '../components/landing/LandingHero';
import { LandingShowcase } from '../components/landing/LandingShowcase';
import { LandingHowItWorks } from '../components/landing/LandingHowItWorks';
import { LandingAskLore } from '../components/landing/LandingAskLore';
import { LandingCategories } from '../components/landing/LandingCategories';
import { LandingTestimonials } from '../components/landing/LandingTestimonials';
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
      if (localStorage.getItem('relore_mock_user')) {
        navigate('/welcome/connect');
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

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 flex flex-col gap-6 lg:gap-8 w-full">
        {/* 2-Column Bento Magazine Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Left Column */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <LandingHero onSignIn={handleSignIn} isLoading={isLoading} />
            <LandingHowItWorks />
            <LandingCategories />
            <LandingCtaBanner onSignIn={handleSignIn} isLoading={isLoading} />
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <LandingShowcase />
            <LandingAskLore />
            <LandingTestimonials />
          </div>
        </div>

        {/* FAQ Accordion Section */}
        <LandingFaq />
      </main>

      <LandingFooter />
    </div>
  );
}
