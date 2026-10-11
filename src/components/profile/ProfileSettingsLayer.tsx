import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Plus,
  Trash2,
  LogOut,
  Download,
  ShieldAlert,
  ExternalLink,
  Copy,
  Check,
  Clock,
  FileText,
  Shield,
  Loader2,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { copy } from '../../copy/en';
import type { LinkedAccount } from '../../api/types';

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface ProfileSettingsLayerProps {
  isOpen: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function ProfileSettingsLayer({
  isOpen,
  onClose,
  onToast,
}: ProfileSettingsLayerProps) {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();

  // State
  const [accountToUnlink, setAccountToUnlink] = useState<LinkedAccount | null>(null);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(display-mode: standalone)').matches;
    }
    return false;
  });
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Listen for PWA install prompt
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleBeforeInstall = (e: Event) => {
        e.preventDefault();
        setInstallPrompt(e as BeforeInstallPromptEvent);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstall);
      return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    }
  }, []);

  // Fetch Linked Accounts
  const {
    data: linkedAccountsData,
    isLoading: isLoadingAccounts,
  } = useQuery({
    queryKey: ['linkedAccounts'],
    queryFn: () => api.getLinkedAccounts(),
    enabled: isOpen,
    staleTime: 30000,
  });

  const accounts = linkedAccountsData?.accounts || [];

  // Generate Linking Code Query
  const {
    data: linkingCodeData,
    isLoading: isLoadingCode,
    refetch: regenerateCode,
  } = useQuery({
    queryKey: ['linkingCode'],
    queryFn: () => api.generateLinkingCode(),
    enabled: isAddAccountOpen,
    staleTime: 5 * 60 * 1000,
  });

  // Unlink Account Mutation
  const unlinkMutation = useMutation({
    mutationFn: (id: string) => api.unlinkAccount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['linkedAccounts'] });
      setAccountToUnlink(null);
      onToast(copy.profile.unlinkSuccess);
    },
    onError: () => {
      onToast('Failed to unlink account. Please try again.');
    },
  });

  // Delete Account Mutation
  const deleteAccountMutation = useMutation({
    mutationFn: () => api.deleteAccount(),
    onSuccess: () => {
      queryClient.clear();
      sessionStorage.clear();
      localStorage.clear();
      setIsDeleteModalOpen(false);
      onToast(copy.profile.deleteSuccess);
      signOut();
    },
    onError: () => {
      onToast('Failed to delete account. Please try again.');
    },
  });

  // Handle Copy Code
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  // Handle Install
  const handleInstallApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setInstallPrompt(null);
        onToast(copy.profile.installedNotice);
      }
    } else {
      // Check iOS user agent
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (isIos) {
        setShowIosGuide((prev) => !prev);
      } else {
        onToast('To install: click your browser’s menu and choose "Install Relore".');
      }
    }
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isDeleteModalOpen) {
          setIsDeleteModalOpen(false);
        } else if (accountToUnlink) {
          setAccountToUnlink(null);
        } else if (isAddAccountOpen) {
          setIsAddAccountOpen(false);
        } else if (isOpen) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleteModalOpen, accountToUnlink, isAddAccountOpen, onClose]);

  if (!isOpen) return null;

  const fullName = user?.user_metadata?.full_name || 'Relore Explorer';
  const email = user?.email || '';

  return (
    <>
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Drawer */}
      <div
        className="fixed z-50 inset-y-0 right-0 w-full sm:max-w-xl bg-canvas border-l-2 border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Profile and Settings"
      >
        {/* Layer Header */}
        <div className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-fraunces font-bold text-xl text-ink">
              {copy.profile.title}
            </h2>
            <span className="text-[#9A3412] font-bold">✦</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 pb-28 space-y-6">
          {/* 1. User Identity Card */}
          <div className="bg-white border-2 border-ink rounded-[24px] p-5 sticker-shadow flex items-center gap-4">
            <Avatar name={fullName} size="lg" className="border-2 border-ink shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="font-fraunces font-bold text-lg text-ink truncate">
                {fullName}
              </h3>
              <p className="text-xs text-ink-muted truncate font-sans">
                {email}
              </p>
            </div>
          </div>

          {/* 2. Linked Instagram Accounts */}
          <div className="bg-white border-2 border-ink rounded-[24px] p-5 sticker-shadow space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-fraunces font-bold text-base text-ink">
                  {copy.profile.linkedAccounts}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {copy.profile.linkedNotice}
                </p>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsAddAccountOpen(true)}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Connect handle
              </Button>
            </div>

            {isLoadingAccounts ? (
              <div className="py-6 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-accent animate-spin" />
              </div>
            ) : accounts.length === 0 ? (
              <div className="p-4 rounded-xl bg-canvas border border-ink text-center space-y-2">
                <p className="text-xs text-ink-muted">
                  No Instagram accounts currently linked.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddAccountOpen(true)}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Link Instagram handle
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-canvas border border-ink"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-white border border-ink flex items-center justify-center text-[#9A3412] shrink-0">
                        <InstagramIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-sans font-bold text-sm text-ink truncate block">
                          @{acc.instagram_username}
                        </span>
                        <span className="text-[11px] text-ink-muted block">
                          Linked {acc.linked_at ? new Date(acc.linked_at).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setAccountToUnlink(acc)}
                      className="text-[#9A3412] hover:bg-[#FFF8F7] shrink-0 text-xs"
                    >
                      {copy.profile.unlink}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Install App (PWA) */}
          <div className="bg-white border-2 border-ink rounded-[24px] p-5 sticker-shadow flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <h3 className="font-fraunces font-bold text-base text-ink flex items-center gap-2">
                <span>{copy.profile.installApp}</span>
                {isInstalled && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#FFEAA7] border border-ink font-sans font-bold text-ink">
                    Installed ✦
                  </span>
                )}
              </h3>
              <p className="text-xs text-ink-muted">
                Fast offline-ready reel vault on your home screen
              </p>
              {showIosGuide && (
                <p className="text-xs text-[#9A3412] font-bold mt-1">
                  {copy.profile.iosInstallGuide}
                </p>
              )}
            </div>

            {!isInstalled && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleInstallApp}
                leftIcon={<Download className="w-3.5 h-3.5" />}
                className="shrink-0"
              >
                Install
              </Button>
            )}
          </div>

          {/* 4. Legal & About */}
          <div className="bg-white border-2 border-ink rounded-[24px] p-5 sticker-shadow space-y-3">
            <h3 className="font-fraunces font-bold text-base text-ink">
              Legal & Policies
            </h3>
            <div className="flex items-center gap-3">
              <Link
                to="/terms"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ink underline hover:opacity-80"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{copy.profile.terms}</span>
              </Link>
              <span className="text-ink-muted">•</span>
              <Link
                to="/privacy"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ink underline hover:opacity-80"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{copy.profile.privacy}</span>
              </Link>
            </div>
            <p className="text-[11px] text-ink-muted">
              Relore v0.1.0 · Personal Reel Vault
            </p>
          </div>

          {/* 5. Sign Out */}
          <div className="bg-white border-2 border-ink rounded-[24px] p-5 sticker-shadow flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <h3 className="font-fraunces font-bold text-base text-ink flex items-center gap-2">
                <span>{copy.profile.signOut}</span>
              </h3>
              <p className="text-xs text-ink-muted">
                Log out of your Relore account on this device
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onClose();
                signOut();
              }}
              leftIcon={<LogOut className="w-3.5 h-3.5" />}
              className="shrink-0"
            >
              {copy.profile.signOut}
            </Button>
          </div>

          {/* 6. Danger Zone */}
          <div className="bg-[#FFF8F7] border-2 border-[#B91C1C] rounded-[24px] p-5 sticker-shadow space-y-3">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <h3 className="font-fraunces font-bold text-sm">
                {copy.profile.dangerZone}
              </h3>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Permanently purges all your saved reels, custom folders, transcripts, and indexing data.
            </p>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setDeleteConfirmInput('');
                setIsDeleteModalOpen(true);
              }}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              {copy.profile.deleteAccount}
            </Button>
          </div>
        </div>
      </div>

      {/* Unlink Account Confirmation Dialog */}
      {accountToUnlink && (
        <Dialog
          isOpen={true}
          onClose={() => setAccountToUnlink(null)}
          title={copy.profile.unlinkConfirmTitle}
          description={copy.profile.unlinkConfirmMessage(accountToUnlink.instagram_username)}
          confirmText="Unlink account"
          cancelText="Cancel"
          isDestructive={true}
          isLoading={unlinkMutation.isPending}
          onConfirm={() => unlinkMutation.mutate(accountToUnlink.id)}
        />
      )}

      {/* Add Account / Linking Code Dialog */}
      {isAddAccountOpen && (
        <Dialog
          isOpen={true}
          onClose={() => setIsAddAccountOpen(false)}
          title="Connect another handle"
          description="Send this 6-character code to @relore.ai on Instagram from the account you want to connect."
        >
          <div className="space-y-5">
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Send this 6-character code to <span className="font-bold text-ink">@relore.ai</span> on Instagram from the account you want to connect.
            </p>

            {isLoadingCode ? (
              <div className="py-8 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-accent animate-spin" />
              </div>
            ) : linkingCodeData ? (
              <div className="space-y-4">
                {/* Code display */}
                <div className="bg-canvas border-2 border-ink rounded-2xl p-4 text-center space-y-2">
                  <div className="font-mono text-3xl sm:text-4xl font-bold tracking-widest text-ink select-all">
                    {linkingCodeData.code}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
                    <Clock className="w-3.5 h-3.5 text-[#9A3412]" />
                    <span>Expires in 10 minutes</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    onClick={() => handleCopyCode(linkingCodeData.code)}
                    leftIcon={codeCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  >
                    {codeCopied ? 'Copied code' : 'Copy code'}
                  </Button>

                  <a
                    href="https://ig.me/m/relore.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block"
                  >
                    <Button
                      variant="secondary"
                      leftIcon={<ExternalLink className="w-4 h-4" />}
                    >
                      Open Instagram
                    </Button>
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-xs text-ink-muted mb-2">Could not generate code.</p>
                <Button variant="secondary" size="sm" onClick={() => regenerateCode()}>
                  Try again
                </Button>
              </div>
            )}

          </div>
        </Dialog>
      )}

      {/* Delete Account Confirmation Dialog */}
      {isDeleteModalOpen && (
        <Dialog
          isOpen={true}
          onClose={() => setIsDeleteModalOpen(false)}
          title={copy.profile.deleteConfirmTitle}
          description={copy.profile.deleteConfirmMessage}
          confirmText="Permanently delete account"
          cancelText="Cancel"
          isDestructive={true}
          isLoading={deleteAccountMutation.isPending}
          isConfirmDisabled={deleteConfirmInput.trim() !== 'DELETE'}
          onConfirm={() => deleteAccountMutation.mutate()}
        >
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-[#FFF8F7] border border-[#B91C1C] text-xs text-[#B91C1C] leading-relaxed">
              {copy.profile.deleteConfirmMessage}
            </div>

            <div className="space-y-2">
              <label htmlFor="delete-confirm-input" className="block text-xs font-bold text-ink">
                {copy.profile.deleteTypePrompt}
              </label>
              <input
                id="delete-confirm-input"
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder="DELETE"
                autoFocus
                className="w-full px-3 py-2 bg-white border-2 border-ink rounded-xl font-mono text-sm uppercase tracking-wider text-ink focus:outline-hidden focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
