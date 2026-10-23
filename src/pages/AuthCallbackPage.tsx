import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { Wordmark } from '../components/ui/Wordmark';
import { Button } from '../components/ui/Button';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [error] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('error_description') || params.get('error');
  });

  useEffect(() => {
    if (isLoading || error) return;

    let isMounted = true;

    async function checkNextStep() {
      try {
        const { accounts } = await api.getLinkedAccounts();
        if (!isMounted) return;

        const pendingCode = sessionStorage.getItem('relore_pending_code');
        const connectTarget = pendingCode ? `/welcome/connect?code=${encodeURIComponent(pendingCode)}` : '/welcome/connect';

        if (!accounts || accounts.length === 0) {
          navigate(connectTarget, { replace: true });
        } else if (user?.user_metadata?.onboarded !== true) {
          navigate('/welcome/folders', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } catch (err: unknown) {
        if (!isMounted) return;
        // If error fetching accounts (or new user with zero accounts), default to connect step
        console.warn('Callback account check error:', err);
        const pendingCode = sessionStorage.getItem('relore_pending_code');
        const connectTarget = pendingCode ? `/welcome/connect?code=${encodeURIComponent(pendingCode)}` : '/welcome/connect';
        navigate(connectTarget, { replace: true });
      }
    }

    checkNextStep();

    return () => {
      isMounted = false;
    };
  }, [user, isLoading, error, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center">
        <Wordmark size="lg" className="mb-6" />
        <div className="bg-white border-2 border-ink rounded-[28px] p-8 max-w-md w-full sticker-shadow">
          <h2 className="font-fraunces text-2xl font-bold mb-2">Couldn't finish sign-in</h2>
          <p className="text-sm text-ink-muted mb-6 leading-relaxed">{error}</p>
          <Button variant="primary" onClick={() => navigate('/', { replace: true })}>
            Return to Welcome
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center">
      <Wordmark size="lg" className="mb-6" />
      <div className="bg-white border-2 border-ink rounded-[28px] p-8 max-w-sm w-full sticker-shadow flex flex-col items-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin mb-4" />
        <h2 className="font-fraunces text-xl font-bold mb-1">Connecting to your lore</h2>
        <p className="text-xs text-ink-muted">Setting up your personal workspace...</p>
      </div>
    </div>
  );
}
