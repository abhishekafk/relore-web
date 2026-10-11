import step1Icon from '../../assets/how-step1-icon.png';
import step2Icon from '../../assets/how-step2-icon.png';

export function LandingHowItWorks() {
  return (
    <div
      id="how-it-works"
      className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between h-full relative"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-fraunces text-2xl sm:text-3xl lg:text-4xl font-bold text-ink tracking-tight flex items-center gap-2">
          <span>How it works</span>
          <span className="text-accent font-sans text-2xl" aria-hidden="true">
            ✦
          </span>
        </h2>

        {/* Hand-drawn note */}
        <div className="rotate-[3deg]">
          <span className="font-caveat font-bold text-base sm:text-lg lg:text-xl text-[#E06D53] tracking-wide inline-flex items-center gap-1">
            <span>takes 30 seconds!</span>
            <span className="text-lg">↙</span>
          </span>
        </div>
      </div>

      {/* 3 Step Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 mt-2">
        {/* Step 1 */}
        <div className="bg-[#FAF4E6] border-2 border-ink rounded-2xl p-5 flex flex-col justify-between sticker-shadow hover-lift transition-all group">
          <div className="flex justify-center items-center h-28 mb-3">
            <img
              src={step1Icon}
              alt="Send reels to Instagram DM"
              className="h-24 w-auto object-contain select-none group-hover:scale-105 transition-transform"
            />
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-6 h-6 rounded-full bg-[#E06D53] text-white font-sans font-bold text-xs flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="font-fraunces font-bold text-lg text-ink">Send a reel</h3>
            </div>
            <p className="font-sans text-xs sm:text-sm text-ink/75 leading-relaxed">
              DM your saved reels to <strong className="text-ink">@relore.ai</strong> on Instagram.
            </p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-[#FAF4E6] border-2 border-ink rounded-2xl p-5 flex flex-col justify-between sticker-shadow hover-lift transition-all group">
          <div className="flex justify-center items-center h-28 mb-3">
            <img
              src={step2Icon}
              alt="Automated collection organization"
              className="h-24 w-auto object-contain select-none group-hover:scale-105 transition-transform"
            />
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-6 h-6 rounded-full bg-[#E06D53] text-white font-sans font-bold text-xs flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="font-fraunces font-bold text-lg text-ink">We organize</h3>
            </div>
            <p className="font-sans text-xs sm:text-sm text-ink/75 leading-relaxed">
              Relore files them into collections automatically.
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-[#FAF4E6] border-2 border-ink rounded-2xl p-5 flex flex-col justify-between sticker-shadow hover-lift transition-all group">
          <div className="flex justify-center items-center h-28 mb-3">
            <div className="w-full max-w-[200px] bg-white border-2 border-ink rounded-full px-3.5 py-2 sticker-shadow flex items-center gap-2 select-none group-hover:scale-105 transition-transform">
              <span className="text-accent text-sm">✦</span>
              <span className="font-sans text-xs font-medium text-ink/70">Ask your lore...</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="w-6 h-6 rounded-full bg-[#E06D53] text-white font-sans font-bold text-xs flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="font-fraunces font-bold text-lg text-ink">You find anything</h3>
            </div>
            <p className="font-sans text-xs sm:text-sm text-ink/75 leading-relaxed">
              Search or just ask. Your saves, finally findable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
