import { Link } from 'react-router-dom';
import { Wordmark } from '../components/ui/Wordmark';
import { Button } from '../components/ui/Button';
import { Home } from 'lucide-react';
import { copy } from '../copy/en';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center select-none selection:bg-accent selection:text-white">
      <header className="mb-8">
        <Wordmark size="md" />
      </header>

      <main className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-12 max-w-lg w-full sticker-shadow space-y-6">
        <div className="relative inline-block mx-auto">
          <div className="w-20 h-20 rounded-2xl bg-[#FFEAA7] border-2 border-ink flex items-center justify-center mx-auto sticker-shadow transform -rotate-3">
            <span className="font-caveat font-bold text-4xl text-ink">404</span>
          </div>
          <span className="absolute -top-2 -right-2 text-2xl text-accent font-serif">✦</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {copy.notFound.title}
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed max-w-sm mx-auto">
            {copy.notFound.subtitle}
          </p>
        </div>

        <div className="pt-2">
          <Link to="/app" className="inline-block w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Home className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              {copy.notFound.backButton}
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
