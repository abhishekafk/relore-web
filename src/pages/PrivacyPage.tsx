import { Link } from 'react-router-dom';
import { Wordmark } from '../components/ui/Wordmark';
import { ArrowLeft } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink py-10 px-6 max-w-3xl mx-auto selection:bg-accent selection:text-white">
      <header className="mb-8 flex items-center justify-between border-b border-ink/10 pb-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-ink hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
        <Wordmark size="sm" />
      </header>

      <main className="space-y-6 font-sans">
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs font-bold text-ink-muted">Last updated: October 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-ink">
          <h2 className="font-fraunces text-xl font-bold text-ink">1. Information we collect</h2>
          <p>
            When you create an account, we store your Google email address and avatar for authentication. When you connect your Instagram handle or direct message links to @relore.ai, we index the public Reels you share, extracting transcripts, key takeaways, and categorization tags for your personal vault.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">2. Video ephemeral processing</h2>
          <p>
            We respect creators and platform boundaries. Relore never hoards raw video files. Video media is processed in ephemeral sandboxes purely to extract speech-to-text transcripts and visual summary frames, and is promptly discarded. Only transcripts, high-level summaries, and low-resolution thumbnails are preserved in your personal vault.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">3. Data sharing & privacy</h2>
          <p>
            Your saved reels, search queries, and custom collections are strictly private to your account. We never sell your personal data or user-generated summaries to third-party data brokers or advertisers.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">4. Data retention and deletion</h2>
          <p>
            You have complete sovereignty over your data. You can delete individual saves or trigger a complete account deletion at any time from your settings. Account deletion immediately and irreversibly cascades to remove your user profile, connection tokens, saves, and collection structures.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">5. Contact us</h2>
          <p>
            If you have questions about your privacy or data handling practices at Relore, reach out to us by direct messaging{' '}
            <a
              href="https://instagram.com/relore.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#9A3412] hover:underline"
            >
              @relore.ai
            </a>{' '}
            on Instagram.
          </p>
        </section>
      </main>
    </div>
  );
}
