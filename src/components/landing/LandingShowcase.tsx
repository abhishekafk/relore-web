import devicesArt from '../../assets/landing/product_showcase_transparent.png';

export function LandingShowcase() {
  return (
    <section id="features" className="w-full py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF2E5] rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Headline & Subtext */}
            <div className="lg:col-span-5 flex flex-col items-start relative z-10">
              <span className="text-accent text-2xl mb-3 select-none" aria-hidden="true">
                ✦
              </span>
              <h2 className="font-fraunces text-3xl sm:text-5xl lg:text-[52px] font-bold text-ink tracking-tight leading-[1.08] mb-4">
                Meet your new home <br />
                for saved reels.
              </h2>
              <p className="font-sans text-base sm:text-lg text-ink/75 leading-relaxed max-w-md">
                Search, browse or just ask. <br className="hidden sm:inline" />
                Everything you saved, in one place.
              </p>

              <div className="mt-8 hidden sm:flex items-center gap-6 select-none opacity-60">
                <span className="text-accent text-xl">✦</span>
                <span className="text-accent text-3xl">✦</span>
              </div>
            </div>

            {/* Right Mockup Showcase */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-end relative">
              {/* Cursive annotation */}
              <div className="self-end mb-3 sm:mb-4 rotate-[-1.5deg] select-none">
                <span className="font-caveat font-bold text-base sm:text-xl lg:text-2xl text-[#E06D53] tracking-wide inline-flex items-center gap-1.5">
                  <span>&mdash; On desktop and mobile &mdash; everywhere you are.</span>
                </span>
              </div>

              <div className="relative w-full max-w-[720px] flex items-center justify-center">
                <img
                  src={devicesArt}
                  alt="Desktop and mobile mockups showing Relore organized folders, search, and recently saved reels"
                  className="w-full h-auto object-contain select-none"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
