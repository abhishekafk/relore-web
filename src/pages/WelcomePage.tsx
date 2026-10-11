import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/ui/Wordmark';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { copy } from '../copy/en';
import heroImg from '../assets/hero.png';

export function WelcomePage() {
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
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-between selection:bg-accent selection:text-white">
      {/* Top Brand Bar */}
      <header className="w-full max-w-5xl mx-auto px-6 py-6 sm:py-8 flex items-center justify-between">
        <Wordmark size="md" />
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-3xl mx-auto px-6 py-4 sm:py-8 flex flex-col items-center text-center">
        {/* Illustrated Hero Art */}
        <div className="relative mb-6 sm:mb-8 select-none hero-float transition-all duration-300">
          <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-[#FFEAA7] border-3 border-ink flex items-center justify-center sticker-shadow overflow-hidden">
            <img
              src={heroImg}
              alt="Person saving and organizing reels"
              width="240"
              height="240"
              className="w-full h-full object-cover"
            />
          </div>
          {/* Floating Handwritten sticker */}
          <div className="absolute -bottom-3 -right-4 sm:-right-8 bg-white border-2 border-ink rounded-full px-4 py-1.5 sticker-shadow rotate-[-4deg]">
            <span className="font-caveat font-bold text-lg sm:text-xl text-accent">
              {copy.brand.handwrittenNote}
            </span>
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="font-fraunces text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink max-w-2xl leading-[1.15] mb-4">
          {copy.brand.tagline}
        </h1>

        {/* Support Description */}
        <p className="font-sans text-base sm:text-lg text-ink-muted max-w-xl leading-relaxed mb-8">
          {copy.brand.supportLine}
        </p>

        {/* Action Button */}
        <div className="flex flex-col items-center gap-3 w-full max-w-xs">
          <GoogleSignInButton onClick={handleSignIn} isLoading={isLoading} />
          {error && <span className="text-xs font-bold text-[#D9381E]">{error}</span>}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-8 border-t border-ink/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-ink-muted">
        <span>© 2026 relore.ai ✦ All rights reserved.</span>
        <div className="flex items-center gap-6">
          <Link to="/terms" className="hover:text-ink hover:underline">
            Terms of Service
          </Link>
          <Link to="/privacy" className="hover:text-ink hover:underline">
            Privacy Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
