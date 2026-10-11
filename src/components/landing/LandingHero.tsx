import { ArrowRight, Loader2 } from 'lucide-react';
import heroIllustration from '../../assets/landing/Cozy Content Curation Moment.png';

interface LandingHeroProps {
  onSignIn: () => void;
  isLoading?: boolean;
}

export function LandingHero({ onSignIn, isLoading = false }: LandingHeroProps) {
  return (
    <div className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
      {/* Sparkle badge */}
      <div className="inline-flex items-center gap-1.5 text-xs font-sans font-bold text-accent mb-4 tracking-wide">
        <span>✦</span>
        <span>YOUR SECOND BRAIN FOR SAVED REELS</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left text column */}
        <div className="md:col-span-6 flex flex-col items-start z-10">
          <h1 className="font-fraunces text-4xl sm:text-5xl lg:text-[52px] font-bold text-ink leading-[1.08] tracking-tight mb-4">
            Your <br />
            saved reels, <br />
            <span className="relative inline-block">
              actually useful.
              <svg
                className="absolute -bottom-1.5 left-0 w-full text-[#E06D53]"
                viewBox="0 0 280 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8C70 3 200 3 278 7"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-base text-ink/75 leading-relaxed max-w-md mb-6">
            Send reels to Relore on Instagram. We organize them, so you can finally find what you
            saved.
          </p>

          {/* Google Sign-in CTA */}
          <div className="flex flex-col items-start gap-2.5 w-full sm:w-auto">
            <button
              onClick={onSignIn}
              disabled={isLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#1E1A17] hover:bg-[#2C2723] text-white font-sans font-bold text-sm sm:text-base px-6 py-3.5 rounded-full border-2 border-ink sticker-shadow active-press transition-all cursor-pointer min-h-[48px] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-white" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>{isLoading ? 'Connecting...' : 'Get started with Google'}</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </button>

            <span className="text-xs font-sans text-ink/60 font-medium">
              Free to use &middot; Works with @relore.ai on Instagram
            </span>
          </div>
        </div>

        {/* Right Hero Illustration Column */}
        <div className="md:col-span-6 flex flex-col items-center justify-center relative mt-4 md:mt-0">
          <div className="relative w-full">
            <img
              src={heroIllustration}
              alt="Lounging with phone, cat sleeping, colorful folder tabs and organized saved reels"
              className="w-full h-auto object-contain select-none pointer-events-none"
              loading="eager"
            />

            {/* Hand-drawn cursive note at bottom left of illustration */}
            <div className="absolute -bottom-2 sm:bottom-0 left-2 sm:left-6 rotate-[-3deg] select-none pointer-events-none">
              <span className="font-caveat font-bold text-lg sm:text-xl text-[#E06D53] tracking-wide">
                same chaotic saves. more order.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
