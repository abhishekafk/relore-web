import devicesArt from '../../assets/landing/product_showcase_transparent.png';

export function LandingShowcase() {
  return (
    <div
      id="features"
      className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between h-full relative overflow-hidden"
    >
      {/* Header with handwritten note */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
        <div className="max-w-md">
          <h2 className="font-fraunces text-2xl sm:text-3xl lg:text-[34px] font-bold text-ink tracking-tight leading-tight mb-2">
            Meet your new home for saved reels.
          </h2>
          <p className="font-sans text-sm sm:text-base text-ink/75 leading-relaxed">
            Search, browse or just ask. Everything you saved, in one place.
          </p>
        </div>

        {/* Handwritten Annotation */}
        <div className="shrink-0 rotate-[-2deg] sm:mt-1 self-start">
          <span className="font-caveat font-bold text-base sm:text-lg lg:text-xl text-[#E06D53] tracking-wide inline-flex items-center gap-1">
            <span>&mdash; On desktop and mobile. everywhere you are.</span>
            <span className="text-lg" aria-hidden="true">
              ↗
            </span>
          </span>
        </div>
      </div>

      {/* Desktop & Mobile UI Mockup Visual */}
      <div className="relative mt-2 rounded-2xl overflow-hidden flex items-center justify-center group">
        <img
          src={devicesArt}
          alt="Desktop and mobile mockups showing Relore organized folders, search, and recently saved reels"
          className="w-full h-auto object-contain rounded-2xl select-none group-hover:scale-[1.01] transition-transform duration-300"
          loading="eager"
        />
      </div>
    </div>
  );
}
