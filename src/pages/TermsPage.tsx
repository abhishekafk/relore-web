import { Link } from 'react-router-dom';
import { Wordmark } from '../components/ui/Wordmark';
import { ArrowLeft } from 'lucide-react';

export function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="text-xs font-bold text-ink-muted">Last updated: October 2026</p>

        <section className="space-y-3 text-sm leading-relaxed text-ink">
          <h2 className="font-fraunces text-xl font-bold text-ink">1. What Relore does</h2>
          <p>
            Relore helps you organize, search, and recall public Instagram Reels that you choose to send to our service. When you direct message a link to @relore.ai, our pipeline transcribes audio, summarizes takeaways, and indexes the content for your personal retrieval.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">2. Your account & saves</h2>
          <p>
            You sign in using your Google account. Your saves are private to your workspace. We only index public reels. Private accounts and unavailable posts cannot be retrieved or stored.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">3. Intellectual property</h2>
          <p>
            You retain full ownership of your personal notes and curated collections. Original video content remains the property of the respective Instagram creators. Relore stores only static preview thumbnails and semantic metadata; video files are deleted immediately after transcription and analysis.
          </p>

          <h2 className="font-fraunces text-xl font-bold text-ink">4. Deleting your data</h2>
          <p>
            You can unlink your Instagram handle or permanently delete your Relore account and all associated personal lore at any time from your settings menu. Account deletion permanently purges all saved records, collections, and embeddings.
          </p>
        </section>
      </main>
    </div>
  );
}
