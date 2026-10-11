import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Wordmark } from '../ui/Wordmark';
import { useAuth } from '../../context/AuthContext';

interface LandingNavbarProps {
  onSignIn: () => void;
  isLoading?: boolean;
}

export function LandingNavbar({ onSignIn, isLoading = false }: LandingNavbarProps) {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7EE]/90 backdrop-blur-md border-b border-ink/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <Wordmark size="md" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-sans font-medium text-ink/80">
          <button
            onClick={() => scrollTo('features')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollTo('how-it-works')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            How it works
          </button>
          <button
            onClick={() => scrollTo('ask-lore')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            Ask AI
          </button>
          <button
            onClick={() => scrollTo('categories')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            Categories
          </button>
          <button
            onClick={() => scrollTo('faqs')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            FAQs
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/app"
              className="inline-flex items-center gap-2 bg-[#1E1A17] text-white font-sans font-bold text-sm px-5 py-2.5 rounded-full border-2 border-ink sticker-shadow hover:bg-[#2C2723] active-press transition-all cursor-pointer"
            >
              <span>Go to your App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <button
                onClick={onSignIn}
                disabled={isLoading}
                className="inline-flex items-center justify-center font-sans font-semibold text-sm px-4 py-2 rounded-full border-2 border-ink/30 text-ink hover:border-ink hover:bg-black/5 active-press transition-all cursor-pointer"
              >
                Log in
              </button>
              <button
                onClick={onSignIn}
                disabled={isLoading}
                className="inline-flex items-center justify-center bg-[#1E1A17] text-white font-sans font-bold text-sm px-5 py-2.5 rounded-full border-2 border-ink sticker-shadow hover:bg-[#2C2723] active-press transition-all cursor-pointer"
              >
                Get started
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="sm:hidden p-2 rounded-xl border-2 border-ink/20 text-ink hover:bg-black/5 active-press"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-b-2 border-ink bg-[#FAF7EE] px-6 py-6 flex flex-col gap-4 animate-in slide-in-from-top-4 duration-200">
          <button
            onClick={() => scrollTo('features')}
            className="text-left font-sans font-semibold text-base text-ink py-2"
          >
            Features
          </button>
          <button
            onClick={() => scrollTo('how-it-works')}
            className="text-left font-sans font-semibold text-base text-ink py-2"
          >
            How it works
          </button>
          <button
            onClick={() => scrollTo('ask-lore')}
            className="text-left font-sans font-semibold text-base text-ink py-2"
          >
            Ask AI
          </button>
          <button
            onClick={() => scrollTo('categories')}
            className="text-left font-sans font-semibold text-base text-ink py-2"
          >
            Categories
          </button>
          <button
            onClick={() => scrollTo('faqs')}
            className="text-left font-sans font-semibold text-base text-ink py-2"
          >
            FAQs
          </button>

          <div className="pt-4 border-t border-ink/10 flex flex-col gap-3">
            {isAuthenticated ? (
              <Link
                to="/app"
                className="w-full text-center bg-[#1E1A17] text-white font-sans font-bold text-sm py-3 rounded-full border-2 border-ink sticker-shadow"
              >
                Go to your App →
              </Link>
            ) : (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignIn();
                  }}
                  className="w-full text-center bg-white text-ink font-sans font-bold text-sm py-3 rounded-full border-2 border-ink sticker-shadow"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignIn();
                  }}
                  className="w-full text-center bg-[#1E1A17] text-white font-sans font-bold text-sm py-3 rounded-full border-2 border-ink sticker-shadow"
                >
                  Get started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
