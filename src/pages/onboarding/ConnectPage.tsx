import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ExternalLink, CheckCircle2, RotateCcw, MessageSquare, AlertCircle } from 'lucide-react';
import { Wordmark } from '../../components/ui/Wordmark';
import { CodeChip } from '../../components/ui/CodeChip';
import { Button } from '../../components/ui/Button';
import { Banner } from '../../components/ui/Banner';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { copy } from '../../copy/en';

export function ConnectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signOut } = useAuth();

  const codeFromUrl = searchParams.get('code') || sessionStorage.getItem('relore_pending_code') || '';

  const [code, setCode] = useState<string | null>(() => {
    return sessionStorage.getItem('relore_linking_code');
  });
  const [expiresAt, setExpiresAt] = useState<string | null>(() => {
    return sessionStorage.getItem('relore_linking_code_expires');
  });

  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState(
    () => !sessionStorage.getItem('relore_linking_code') || !sessionStorage.getItem('relore_linking_code_expires')
  );
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Bot code redemption state
  const [botCode, setBotCode] = useState(() => codeFromUrl.toUpperCase());
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemSuccessMsg, setRedeemSuccessMsg] = useState<string | null>(null);

  // Success state when linked
  const [isLinked, setIsLinked] = useState(false);
  const [linkedHandle, setLinkedHandle] = useState<string | null>(null);

  const pollIntervalRef = useRef<number | null>(null);
  const autoRedeemedRef = useRef(false);

  // Auto-redeem code if supplied via direct link from Instagram button
  useEffect(() => {
    if (codeFromUrl && !isLinked && !autoRedeemedRef.current && codeFromUrl.trim().length >= 4) {
      autoRedeemedRef.current = true;
      const cleanCode = codeFromUrl.trim().toUpperCase();
      setBotCode(cleanCode);
      sessionStorage.removeItem('relore_pending_code');

      setIsRedeeming(true);
      setRedeemError(null);
      api.redeemLinkingCode(cleanCode)
        .then((res) => {
          const count = res.swept_reels_count || 0;
          setRedeemSuccessMsg(copy.onboarding.redeemSuccess(count));
          setIsLinked(true);
          setTimeout(() => {
            navigate('/welcome/folders');
          }, 2000);
        })
        .catch((err: unknown) => {
          setRedeemError(
            err instanceof Error ? err.message : "Couldn't redeem code automatically. Please check and try again below."
          );
        })
        .finally(() => {
          setIsRedeeming(false);
        });
    }
  }, [codeFromUrl, isLinked, navigate]);

  // 1. Generate code manually or on refresh
  const fetchNewCode = async () => {
    try {
      setIsGenerating(true);
      setGenerateError(null);
      const res = await api.generateLinkingCode();
      setCode(res.code);
      setExpiresAt(res.expires_at);
      sessionStorage.setItem('relore_linking_code', res.code);
      sessionStorage.setItem('relore_linking_code_expires', res.expires_at);
    } catch (err: unknown) {
      setGenerateError(err instanceof Error ? err.message : 'Failed to generate linking code.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    if (!code || !expiresAt) {
      api.generateLinkingCode()
        .then((res) => {
          if (!ignore) {
            setCode(res.code);
            setExpiresAt(res.expires_at);
            sessionStorage.setItem('relore_linking_code', res.code);
            sessionStorage.setItem('relore_linking_code_expires', res.expires_at);
          }
        })
        .catch((err: unknown) => {
          if (!ignore) {
            setGenerateError(err instanceof Error ? err.message : 'Failed to generate linking code.');
          }
        })
        .finally(() => {
          if (!ignore) {
            setIsGenerating(false);
          }
        });
    }
    return () => {
      ignore = true;
    };
  }, [code, expiresAt]);

  // 2. Countdown timer and auto-refresh on expiry
  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const remainingMs = new Date(expiresAt).getTime() - Date.now();
      const remainingSec = Math.max(0, Math.floor(remainingMs / 1000));
      setSecondsRemaining(remainingSec);

      if (remainingSec === 0 && !isGenerating && !isLinked) {
        // Code expired, regenerate
        fetchNewCode();
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, isGenerating, isLinked]);

  // 3. Polling for account link every 3 seconds while document is visible
  useEffect(() => {
    if (isLinked) return;

    const checkLink = async () => {
      if (document.hidden) return;
      try {
        const { accounts } = await api.getLinkedAccounts();
        if (accounts && accounts.length > 0) {
          setIsLinked(true);
          setLinkedHandle(accounts[0].instagram_username);
          setTimeout(() => {
            navigate('/welcome/folders');
          }, 1800);
        }
      } catch {
        // Silently ignore polling hiccups
      }
    };

    pollIntervalRef.current = window.setInterval(checkLink, 3000);
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [isLinked, navigate]);

  // 4. Redeem code sent by bot
  const handleRedeemBotCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!botCode.trim()) return;

    try {
      setIsRedeeming(true);
      setRedeemError(null);
      const res = await api.redeemLinkingCode(botCode.trim());
      const count = res.swept_reels_count || 0;
      setRedeemSuccessMsg(copy.onboarding.redeemSuccess(count));
      setIsLinked(true);
      setTimeout(() => {
        navigate('/welcome/folders');
      }, 2000);
    } catch (err: unknown) {
      setRedeemError(
        err instanceof Error ? err.message : "Couldn't redeem — check the code and try again."
      );
    } finally {
      setIsRedeeming(false);
    }
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-between selection:bg-accent selection:text-white">
      {/* Header */}
      <header className="w-full max-w-4xl mx-auto px-6 py-6 flex items-center justify-between border-b border-ink/10">
        <Wordmark size="md" />
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold font-sans px-3 py-1 bg-white border border-ink rounded-full">
            Step 1 of 2
          </span>
          <button
            type="button"
            onClick={signOut}
            className="text-xs font-bold text-ink-muted hover:text-ink hover:underline cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-xl mx-auto px-6 py-8 flex flex-col items-center text-center">
        {/* Success Splash */}
        {isLinked ? (
          <div className="bg-white border-2 border-ink rounded-[28px] p-8 w-full sticker-shadow flex flex-col items-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#A9D5B5] border-2 border-ink flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-deepgreen" />
            </div>
            <h2 className="font-fraunces text-2xl sm:text-3xl font-bold mb-2">
              {redeemSuccessMsg || copy.onboarding.connectedSuccess}
            </h2>
            <p className="font-sans text-sm text-ink-muted mb-4">
              {linkedHandle ? `Linked to @${linkedHandle}` : 'Account linked successfully.'}
            </p>
            <div className="text-xs font-bold text-accent animate-pulse">
              Setting up your folders...
            </div>
          </div>
        ) : (
          <div className="bg-white border-2 border-ink rounded-[28px] p-6 sm:p-8 w-full sticker-shadow text-left">
            <div className="text-center mb-6">
              <h1 className="font-fraunces text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                {copy.onboarding.step1Title}
              </h1>
              <p className="font-sans text-sm text-ink-muted leading-relaxed">
                {copy.onboarding.step1Subtitle}
              </p>
            </div>

            {/* Error or Generating State */}
            {generateError ? (
              <div className="mb-6 p-4 rounded-2xl bg-[#FFF0ED] border-2 border-[#D9381E] flex flex-col items-center gap-3 text-center">
                <AlertCircle className="w-6 h-6 text-[#D9381E]" />
                <span className="text-xs font-bold text-[#D9381E]">{generateError}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={fetchNewCode}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  Retry
                </Button>
              </div>
            ) : (
              /* Code Display Card */
              <div className="flex flex-col items-center p-6 bg-canvas rounded-2xl border-2 border-ink mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Your One-Time Code
                </span>
                {code ? (
                  <CodeChip code={code} className="mb-3" />
                ) : (
                  <div className="h-14 flex items-center justify-center text-sm font-bold text-ink-muted animate-pulse">
                    Generating linking code...
                  </div>
                )}
                {secondsRemaining > 0 && (
                  <span className="text-xs font-bold text-ink-muted">
                    Expires in {formatCountdown(secondsRemaining)}
                  </span>
                )}
              </div>
            )}

            {/* Instructions Steps */}
            <ol className="space-y-3 font-sans text-sm mb-6 pl-2">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  1
                </span>
                <span>Copy your 6-character code above.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  2
                </span>
                <span>Open Instagram and send a direct message to <strong>@relore.ai</strong>.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3
                </span>
                <span>Paste the code. We’ll link your accounts automatically.</span>
              </li>
            </ol>

            {/* Primary Action Button */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <a
                href="https://ig.me/m/relore.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-ink text-canvas font-sans font-bold text-sm px-5 py-3 rounded-full border-2 border-ink sticker-shadow hover:bg-[#3d3834] transition-all focus-ring active-press text-center"
              >
                <MessageSquare className="w-4 h-4 text-accent" />
                <span>Open Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Waiting Pulse */}
            <div className="flex items-center justify-center gap-2 py-2 text-xs font-bold text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-accent animate-ping" />
              <span>{copy.onboarding.waitingForDm}</span>
            </div>

            {/* Divider */}
            <div className="relative my-8 text-center border-t border-ink/20">
              <span className="relative -top-3 bg-white px-3 text-xs font-bold text-ink-muted uppercase tracking-wider">
                Or
              </span>
            </div>

            {/* Redeem Bot Code Alternative Path */}
            <form onSubmit={handleRedeemBotCode} className="space-y-3">
              <span className="block text-xs font-bold text-ink">
                {copy.onboarding.alreadySentPrompt}
              </span>
              <div className="flex gap-2">
                <Input
                  value={botCode}
                  onChange={(e) => setBotCode(e.target.value.toUpperCase())}
                  placeholder="e.g. RL-9X2B8K"
                  className="font-mono text-center tracking-wider"
                  maxLength={10}
                />
                <Button
                  type="submit"
                  variant="secondary"
                  isLoading={isRedeeming}
                  disabled={!botCode.trim()}
                >
                  {copy.onboarding.redeemButton}
                </Button>
              </div>
              {redeemError && (
                <span className="block text-xs font-bold text-[#D9381E]">{redeemError}</span>
              )}
            </form>
          </div>
        )}
      </main>

      {/* Footer / Offline check */}
      <footer className="w-full max-w-4xl mx-auto px-6 py-6 text-center text-xs text-ink-muted">
        {!navigator.onLine && (
          <div className="max-w-md mx-auto mb-2">
            <Banner variant="offline" message="You appear to be offline. Please reconnect to complete linking." />
          </div>
        )}
        <span>Need help? Message @relore.ai on Instagram directly.</span>
      </footer>
    </div>
  );
}
