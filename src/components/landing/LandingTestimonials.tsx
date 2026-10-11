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
    <div className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 flex flex-col justify-between h-full relative">
      <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-5">
        Loved by people who save everything.
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TESTIMONIALS.map((t) => (
          <div
            key={t.name}
            className="bg-[#FAF4E6] border-2 border-ink rounded-2xl p-4 sm:p-5 flex flex-col justify-between sticker-shadow hover-lift transition-all"
          >
            <p className="font-sans italic text-xs sm:text-sm text-ink/80 leading-relaxed mb-4">
              {t.quote}
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-ink/10">
              <img
                src={t.avatar}
                alt={t.name}
                className="w-8 h-8 rounded-full border border-ink object-cover shrink-0"
              />
              <div className="leading-tight">
                <h4 className="font-sans font-bold text-xs sm:text-sm text-ink">{t.name}</h4>
                <span className="font-sans text-[11px] text-ink/60">{t.role}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
