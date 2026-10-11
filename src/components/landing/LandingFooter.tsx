import { Link } from 'react-router-dom';
import { Wordmark } from '../ui/Wordmark';

export function LandingFooter() {
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full border-t border-ink/10 py-10 mt-12 bg-[#FAF7EE] text-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Brand & Tagline */}
        <div className="flex flex-col items-center md:items-start gap-1 text-center md:text-left">
          <Wordmark size="md" />
          <p className="text-xs font-sans text-ink/70">
            Your saved reels, actually useful.
          </p>
        </div>

        {/* Center Navigation Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-sans font-medium text-ink/75">
          <button onClick={() => scrollTo('features')} className="hover:text-ink transition-colors cursor-pointer">
            Features
          </button>
          <button onClick={() => scrollTo('how-it-works')} className="hover:text-ink transition-colors cursor-pointer">
            How it works
          </button>
          <button onClick={() => scrollTo('for-creators')} className="hover:text-ink transition-colors cursor-pointer">
            For creators
          </button>
          <button onClick={() => scrollTo('faqs')} className="hover:text-ink transition-colors cursor-pointer">
            FAQs
          </button>
          <Link to="/privacy" className="hover:text-ink transition-colors">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-ink transition-colors">
            Terms
          </Link>
        </div>

        {/* Right Instagram */}
        <div className="flex items-center gap-4">
          <a
            href="https://instagram.com/relore.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-sans font-semibold text-ink/90 hover:text-ink hover:underline"
          >
            <svg className="w-4 h-4 text-accent fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            <span>@relore.ai</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
