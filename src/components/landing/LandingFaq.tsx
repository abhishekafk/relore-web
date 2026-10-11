import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How does sending reels on Instagram work?',
    a: 'Just share or DM any reel directly to @relore.ai on Instagram. Relore transcribes it, extracts key takeaways (full recipes, ingredients, tracklists, or workout steps), and organizes it into your private collections in seconds.',
  },
  {
    q: 'Do I need to download an app?',
    a: 'No app download required! Relore works seamlessly in any browser on your phone, tablet, and desktop. You can also tap "Add to Home Screen" to install it as a lightweight Progressive Web App (PWA).',
  },
  {
    q: 'Can I search for ingredients, steps, or songs?',
    a: 'Yes! Relore features AI semantic search. You don’t have to remember exact captions—search "garlic pasta with mushrooms" or "chest workout routine" and Relore finds the exact reel immediately.',
  },
  {
    q: 'Can Relore create new collections automatically?',
    a: 'Yes! When you send a reel, our AI automatically tags and classifies it into relevant folders like Food & Recipes, Fitness, Movies, or custom topics matching your interests.',
  },
  {
    q: 'Is Relore free to use?',
    a: 'Yes, Relore is completely free to get started. Just connect with your Google account and start organizing your saves right away.',
  },
  {
    q: 'Are my saved reels private?',
    a: '100% private. Your saved lore and collections are strictly linked to your authenticated Google account. We never share or sell your data.',
  },
];

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div
      id="faqs"
      className="bg-[#FAF7EE] border-2 border-ink rounded-[28px] sticker-shadow p-6 sm:p-8 lg:p-10 relative"
    >
      <div className="max-w-2xl mx-auto text-center mb-8">
        <h2 className="font-fraunces text-2xl sm:text-3xl lg:text-4xl font-bold text-ink tracking-tight mb-2">
          Frequently Asked Questions
        </h2>
        <p className="font-sans text-sm sm:text-base text-ink/75">
          Everything you need to know about organizing your saved reels with Relore.
        </p>
      </div>

      <div className="max-w-3xl mx-auto flex flex-col gap-3">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.q}
              className="bg-[#FAF4E6] border-2 border-ink rounded-2xl overflow-hidden sticker-shadow transition-all"
            >
              <button
                onClick={() => toggle(idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-fraunces font-bold text-base sm:text-lg text-ink cursor-pointer hover:bg-black/5 transition-colors"
                aria-expanded={isOpen}
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-accent' : 'text-ink/60'
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 font-sans text-sm sm:text-base text-ink/80 leading-relaxed border-t border-ink/10 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
