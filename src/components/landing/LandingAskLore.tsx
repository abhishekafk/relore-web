import askCardArt from '../../assets/landing/routine_planner_transparent.png';

export function LandingAskLore() {
  return (
    <div
      id="ask-lore"
      className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between h-full relative overflow-hidden"
    >
      <div className="mb-4">
        <h2 className="font-fraunces text-2xl sm:text-3xl lg:text-4xl font-bold text-ink tracking-tight mb-2">
          Ask anything from your saved reels.
        </h2>
        <p className="font-sans text-sm sm:text-base text-ink/75 leading-relaxed">
          Recipes, routines, recommendations &mdash; no more endless scrolling.
        </p>
      </div>

      {/* Interactive AI Chat & Phone Mockup Visual */}
      <div className="relative mt-2 rounded-2xl overflow-hidden flex items-center justify-center group">
        <img
          src={askCardArt}
          alt="Ask your lore phone chat mockup showing an AI-built morning, evening, and weekend routine from saved reels"
          className="w-full h-auto object-contain rounded-2xl select-none group-hover:scale-[1.01] transition-transform duration-300"
          loading="lazy"
        />
      </div>
    </div>
  );
}
