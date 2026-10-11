import routinePlannerArt from '../../assets/landing/routine_planner_transparent.png';
import cardsCollageArt from '../../assets/landing/cards_collage_transparent.png';

const PROMPT_PILLS = [
  '"Build a 3-day workout plan"',
  '"What movies should I watch this weekend?"',
  '"Find that pasta recipe I saved"',
  '"Show my hair inspiration"',
];

export function LandingAskLore() {
  return (
    <section id="ask-lore" className="w-full py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF2E5] rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Phone Mockup Column */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center relative order-2 lg:order-1">
              <div className="relative w-full max-w-[500px]">
                <img
                  src={routinePlannerArt}
                  alt="Ask your lore phone chat mockup showing an AI-built routine from saved reels"
                  className="w-full h-auto object-contain select-none"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Right Headline, Prompts & Cards Column */}
            <div className="lg:col-span-6 flex flex-col items-start relative z-10 order-1 lg:order-2">
              {/* Handwritten Note */}
              <div className="self-end mb-2 rotate-[-2deg] select-none">
                <span className="font-caveat font-bold text-base sm:text-xl text-[#E06D53] tracking-wide inline-flex items-center gap-1.5">
                  <span>Your saves know the answer.</span>
                  <span className="text-xl">&swarr;</span>
                </span>
              </div>

              <h2 className="font-fraunces text-3xl sm:text-5xl lg:text-[52px] font-bold text-ink tracking-tight leading-[1.08] mb-4">
                Ask anything from <br />
                your saved reels.
              </h2>
              <p className="font-sans text-base sm:text-lg text-ink/75 leading-relaxed max-w-md mb-6">
                Recipes, routines, recommendations &mdash; <br className="hidden sm:inline" />
                no more endless scrolling.
              </p>

              {/* Interactive prompt pills */}
              <div className="flex flex-col gap-2.5 w-full sm:w-auto mb-8">
                {PROMPT_PILLS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="bg-white/90 hover:bg-white border-2 border-ink rounded-full px-5 py-2.5 text-xs sm:text-sm font-sans font-medium text-ink/90 sticker-shadow hover-lift active-press transition-all cursor-pointer text-left self-start"
                  >
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>

              {/* Floating lifestyle cards visual */}
              <div className="w-full max-w-[340px] sm:max-w-[400px] -mt-2 self-start sm:self-center lg:self-start">
                <img
                  src={cardsCollageArt}
                  alt="Curated cards for recipes, workouts, and haircuts"
                  className="w-full h-auto object-contain select-none drop-shadow-sm"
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
