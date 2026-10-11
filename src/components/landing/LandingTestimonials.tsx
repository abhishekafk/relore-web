import avatarAanya from '../../assets/avatar-aanya.png';
import avatarRohan from '../../assets/avatar-rohan.png';
import avatarKavya from '../../assets/avatar-kavya.png';

const TESTIMONIALS = [
  {
    quote: '“I used to save everything and never find it again. Relore just gets it.”',
    name: 'Aanya',
    role: 'Student',
    avatar: avatarAanya,
  },
  {
    quote: '“Finally found that pasta recipe I saved 6 months ago.”',
    name: 'Rohan',
    role: 'Product Manager',
    avatar: avatarRohan,
  },
  {
    quote: '“My grooming, fitness and travel inspo are all in one place now.”',
    name: 'Kavya',
    role: 'Designer',
    avatar: avatarKavya,
  },
];

export function LandingTestimonials() {
  return (
    <section className="w-full py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4 mb-8 sm:mb-12 text-center">
          <span className="text-accent text-2xl hidden sm:inline select-none" aria-hidden="true">
            ✦
          </span>
          <h2 className="font-fraunces text-3xl sm:text-4xl lg:text-5xl font-bold text-ink tracking-tight">
            Loved by people who save everything.
          </h2>
          <span className="text-accent text-2xl hidden sm:inline select-none" aria-hidden="true">
            ✦
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-[#FFFDF8] border-2 border-ink rounded-2xl p-6 sm:p-7 flex flex-col justify-between sticker-shadow hover-lift transition-all"
            >
              <p className="font-sans italic text-sm sm:text-base text-ink/85 leading-relaxed mb-6">
                {t.quote}
              </p>
              <div className="flex items-center gap-3.5 pt-4 border-t border-ink/10">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full border-2 border-ink object-cover shrink-0"
                />
                <div className="leading-tight">
                  <h4 className="font-sans font-bold text-sm sm:text-base text-ink">{t.name}</h4>
                  <span className="font-sans text-xs text-ink/60">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
