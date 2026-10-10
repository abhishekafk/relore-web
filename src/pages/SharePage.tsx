import { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function SharePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (isLoading || hasNavigated.current) return;
    hasNavigated.current = true;

    const rawUrl = searchParams.get('url') || '';
    const rawText = searchParams.get('text') || '';
    const rawTitle = searchParams.get('title') || '';

    // Extract potential URL from url param or text
    let targetUrl = rawUrl;
    if (!targetUrl && rawText) {
      const match = rawText.match(/https?:\/\/[^\s]+/);
      if (match) {
        targetUrl = match[0];
      }
    }
    if (!targetUrl && rawTitle) {
      const match = rawTitle.match(/https?:\/\/[^\s]+/);
      if (match) {
        targetUrl = match[0];
      }
    }

    const destination = !isAuthenticated
      ? '/'
      : user?.user_metadata?.onboarded !== true
        ? '/welcome/connect'
        : '/app';

    if (targetUrl) {
      navigate(`${destination}?add=1&url=${encodeURIComponent(targetUrl)}`, { replace: true });
    } else {
      navigate(destination, { replace: true });
    }
  }, [isLoading, isAuthenticated, user, searchParams, navigate]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center">
      <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
      <p className="font-serif text-lg text-ink font-semibold">Opening in your lore...</p>
    </div>
  );
}
