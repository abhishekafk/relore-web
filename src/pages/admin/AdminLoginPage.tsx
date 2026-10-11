import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Eye, EyeOff, Lock, User, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { adminApi } from '../../api/adminClient';
import { Wordmark } from '../../components/ui/Wordmark';
import { Button } from '../../components/ui/Button';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already authenticated, redirect straight to admin panel
  useEffect(() => {
    if (adminApi.isAuthenticated()) {
      navigate('/admin', { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await adminApi.login(username.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Invalid administrator credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar */}
      <header className="flex items-center justify-between max-w-5xl mx-auto w-full py-2">
        <Link to="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Wordmark size="md" />
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to App</span>
        </Link>
      </header>

      {/* Center Form Card */}
      <main className="flex-1 flex items-center justify-center py-10">
        <div className="w-full max-w-md bg-white border-2 border-ink rounded-[28px] p-6 sm:p-8 sticker-shadow space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#FFEAA7] border-2 border-ink flex items-center justify-center mx-auto sticker-shadow">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <h1 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
              Control Center
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Sign in to manage test users, view linked Instagrams, and control AI access.
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-[#FFF8F7] border-2 border-ink rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#B91C1C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-bold leading-snug">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Admin Username
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-ink-muted pointer-events-none">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="e.g. abhiwouldmakeit"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9.5 pr-3 py-2.5 bg-canvas border-2 border-ink rounded-xl text-sm font-sans text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Admin Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-ink-muted pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9.5 pr-10 py-2.5 bg-canvas border-2 border-ink rounded-xl text-sm font-sans text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 text-ink-muted hover:text-ink cursor-pointer focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full justify-center mt-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </span>
              ) : (
                'Sign in to Control Center ✦'
              )}
            </Button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-ink-faint py-2">
        <span>Relore Internal Administration · Private Access Only</span>
      </footer>
    </div>
  );
}
