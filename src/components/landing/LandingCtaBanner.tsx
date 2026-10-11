import { ArrowRight, Loader2 } from 'lucide-react';
import bannerCharacter from '../../assets/landing/cushions_girl_transparent.png';
import folderCollageArt from '../../assets/landing/folder_collage_transparent.png';

interface LandingCtaBannerProps {
  onSignIn: () => void;
  isLoading?: boolean;
}

export function LandingCtaBanner({ onSignIn, isLoading = false }: LandingCtaBannerProps) {
  return (
    <section className="w-full py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FFEBA5] border-2 border-ink rounded-[32px] sm:rounded-[40px] sticker-shadow-lg p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left Lounging Character with Cursive note */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start relative order-2 lg:order-1">
              <div className="mb-2 rotate-[-3deg] select-none self-center lg:self-start">
                <span className="font-caveat font-bold text-lg sm:text-xl text-[#E06D53] tracking-wide inline-flex items-center gap-1.5">
                  <span>Less scrolling. More doing.</span>
                  <span className="text-xl">&swarr;</span>
                </span>
              </div>
              <div className="w-full max-w-[280px] sm:max-w-[340px]">
                <img
                  src={bannerCharacter}
                  alt="Lounging with phone on cozy cushions"
                  className="w-full h-auto object-contain select-none"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Center Headline & Action */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left z-10 order-1 lg:order-2">
              <h2 className="font-fraunces text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-tight tracking-tight mb-6">
                Save now. <br />
                <span className="relative inline-block">
                  Thank yourself later.
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-[#E06D53]"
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
              </h2>

              <div className="flex flex-col items-center lg:items-start gap-3 w-full sm:w-auto">
                <button
                  onClick={onSignIn}
                  disabled={isLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#1E1A17] hover:bg-[#2C2723] text-white font-sans font-bold text-base px-8 py-4 rounded-full border-2 border-ink sticker-shadow active-press transition-all cursor-pointer min-h-[52px] disabled:opacity-50"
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
                  <span>{isLoading ? 'Connecting...' : 'Get started for free'}</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>

                <span className="text-xs font-sans text-ink/70 font-medium">
                  Free to use &middot; Works with @relore.ai on Instagram
                </span>
              </div>
            </div>

            {/* Right Folder Collage Visual */}
            <div className="lg:col-span-3 flex items-center justify-center lg:justify-end order-3">
              <div className="w-full max-w-[220px] sm:max-w-[260px] lg:max-w-[280px]">
                <img
                  src={folderCollageArt}
                  alt="Relore folder with curated saves"
                  className="w-full h-auto object-contain select-none"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
