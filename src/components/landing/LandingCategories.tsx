import { Scissors, Clapperboard, Soup, Dumbbell, Sparkles, Armchair } from 'lucide-react';

const CATEGORIES = [
  {
    name: 'Hair & Grooming',
    icon: Scissors,
    bg: '#FFE2D4',
  },
  {
    name: 'Movies & Shows',
    icon: Clapperboard,
    bg: '#EADBFF',
  },
  {
    name: 'Food & Recipes',
    icon: Soup,
    bg: '#FFF1B8',
  },
  {
    name: 'Fitness & Gym',
    icon: Dumbbell,
    bg: '#D4F4DF',
  },
  {
    name: 'Skincare',
    icon: Sparkles,
    bg: '#FCE0EC',
  },
  {
    name: 'Home & Decor',
    icon: Armchair,
    bg: '#D8EEFD',
  },
  {
    name: 'and more...',
    icon: null,
    bg: '#FAF7EE',
    isDashed: true,
  },
];

export function LandingCategories() {
  return (
    <div
      id="categories"
      className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between h-full relative"
    >
      <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-5">
        A home for every kind of save.
      </h2>

      {/* Grid of pastel category tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.name}
              style={{ backgroundColor: cat.bg }}
              className={`border-2 border-ink ${
                cat.isDashed ? 'border-dashed' : 'border-solid'
              } rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 sticker-shadow hover-lift active-press transition-all cursor-pointer min-h-[105px] group`}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-ink group-hover:scale-110 transition-transform">
                {Icon ? (
                  <Icon className="w-5 h-5 stroke-[2.2]" />
                ) : (
                  <span className="text-accent text-xl leading-none">✦</span>
                )}
              </div>
              <span className="font-sans font-bold text-xs sm:text-[13px] text-ink leading-tight">
                {cat.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
