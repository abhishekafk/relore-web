import { useEffect, useState } from 'react';
import {
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  RotateCcw,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Dialog } from '../ui/Dialog';
import { Skeleton } from '../ui/Skeleton';
import { getCollectionBgColor } from '../../design/collectionColors';
import { copy } from '../../copy/en';
import type { CollectionItem } from '../../api/types';

interface ReelDetailLayerProps {
  vaultId: string | null;
  onClose: () => void;
  onSelectTag?: (tag: string) => void;
  onDeleted?: (vaultId: string) => void;
  isBesideChat?: boolean;
}

const RETRYABLE_REASONS = new Set([
  'rate_limited',
  'connection_error',
  'processing_error',
  'transient',
]);

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function ReelDetailLayer({
  vaultId,
  onClose,
  onSelectTag,
  onDeleted,
  isBesideChat = false,
}: ReelDetailLayerProps) {
  const queryClient = useQueryClient();
  const [showTranscript, setShowTranscript] = useState(false);
  const [isAddCollectionOpen, setIsAddCollectionOpen] = useState(false);
  const [collectionSearch, setCollectionSearch] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleCopySummary = () => {
    if (!entry?.summary || entry.summary.length === 0) return;
    const textToCopy = entry.summary
      .map((item) => item.replace(/\*\*/g, ''))
      .join('\n\n');
    navigator.clipboard.writeText(textToCopy);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && vaultId && !isDeleteDialogOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [vaultId, isDeleteDialogOpen, onClose]);

  // Lock body scroll on mobile/desktop when layer is open
  useEffect(() => {
    if (vaultId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      if (!isBesideChat) {
        document.body.style.overflow = 'unset';
      }
    };
  }, [vaultId, isBesideChat]);

  // Query Vault entry detail
  const {
    data: detailData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['vaultDetail', vaultId],
    queryFn: () => (vaultId ? api.getVaultItem(vaultId) : null),
    enabled: !!vaultId,
  });

  // Query user's collections to allow adding to collections
  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.getCollections(),
    enabled: !!vaultId,
  });

  const allCollections: CollectionItem[] = collectionsData?.collections || [];
  const entry = detailData?.entry;

  const [collectionActionError, setCollectionActionError] = useState<string | null>(null);

  // Optimistic Mutation: Add to collection
  const addCollectionMutation = useMutation({
    mutationFn: async (collectionId: string) => {
      if (!vaultId) return;
      setCollectionActionError(null);
      await api.addReelToCollection(collectionId, vaultId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaultDetail', vaultId] });
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      setIsAddCollectionOpen(false);
      setCollectionSearch('');
    },
    onError: (err: unknown) => {
      setCollectionActionError(err instanceof Error ? err.message : 'Failed to add to folder');
    },
  });

  // Optimistic Mutation: Remove from collection
  const removeCollectionMutation = useMutation({
    mutationFn: async (collectionId: string) => {
      if (!vaultId) return;
      setCollectionActionError(null);
      await api.removeReelFromCollection(collectionId, vaultId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaultDetail', vaultId] });
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      queryClient.invalidateQueries({ queryKey: ['collections'] });
    },
    onError: (err: unknown) => {
      setCollectionActionError(err instanceof Error ? err.message : 'Failed to remove from folder');
    },
  });

  // Mutation: Delete save from vault
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!vaultId) return;
      await api.deleteVaultItem(vaultId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      setIsDeleteDialogOpen(false);
      if (vaultId && onDeleted) onDeleted(vaultId);
      onClose();
    },
  });

  if (!vaultId) return null;

  // Filter collections available to add
  const existingCollectionIds = new Set(
    entry?.collections?.map((c: { id: string }) => c.id) || []
  );
  const availableCollections = allCollections.filter(
    (c) =>
      !existingCollectionIds.has(c.id) &&
      c.name.toLowerCase().includes(collectionSearch.toLowerCase().trim())
  );

  const isFailed = entry?.status === 'failed';
  const isProcessing = entry?.status === 'pending' || entry?.status === 'running';
  const isRetryable = entry?.failure_reason && RETRYABLE_REASONS.has(entry.failure_reason);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity duration-200 ${
          isBesideChat ? 'z-[55] lg:z-40' : 'z-40'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Layer Container: Desktop Left of Chat / Mobile Over Chat */}
      <div
        className={`fixed inset-y-0 bg-canvas border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200 ${
          isBesideChat
            ? 'z-[60] lg:z-50 right-0 lg:right-[480px] xl:right-[500px] w-full lg:w-[520px] xl:w-[580px] border-l-2 lg:border-r-2'
            : 'z-50 right-0 w-full lg:max-w-xl border-l-2'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={entry?.title || 'Reel detail'}
      >
        {/* Layer Header */}
        <div className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-fraunces font-bold text-lg text-ink">
              Save Detail
            </span>
            {entry?.status && (
              <Badge
                variant={
                  isFailed ? 'default' : isProcessing ? 'accent' : 'dark'
                }
              >
                {entry.status}
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 pb-28 space-y-6">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="w-full aspect-[4/3] rounded-2xl" />
              <Skeleton className="h-8 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-5/6 rounded-md" />
            </div>
          )}

          {error && (
            <div className="p-6 bg-[#FFF0ED] border-2 border-[#D9381E] rounded-2xl text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-[#D9381E] mx-auto" />
              <h3 className="font-fraunces text-lg font-bold text-ink">
                Failed to load save
              </h3>
              <p className="text-xs text-ink-muted">
                {error instanceof Error ? error.message : 'Please check your connection.'}
              </p>
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          )}

          {entry && (
            <>
              {/* Static Media Preview (Never a play button) */}
              <div className="relative w-full aspect-[4/3] bg-[#EFE8D8] border-2 border-ink rounded-2xl overflow-hidden sticker-shadow">
                {entry.thumbnail_url ? (
                  <img
                    src={entry.thumbnail_url}
                    alt={entry.title || 'Reel preview'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-ink-muted gap-2">
                    <span className="text-4xl text-accent">✦</span>
                    <span className="text-xs font-bold">Static preview</span>
                  </div>
                )}
                {entry.media_type === 'carousel' && (
                  <div className="absolute top-3 right-3 px-3 py-1 bg-ink/80 text-white rounded-full text-xs font-bold border border-white">
                    Carousel · {entry.slide_count || 'Multi'} slides
                  </div>
                )}
              </div>

              {/* Title & Instagram Link */}
              <div className="space-y-3">
                <h1 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink leading-tight">
                  {entry.title || 'Untitled save'}
                </h1>

                {entry.permalink && (
                  <a
                    href={entry.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-ink rounded-xl text-xs font-bold text-ink hover:bg-canvas transition-colors focus-ring cursor-pointer sticker-shadow"
                  >
                    <span>Open on Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Failed State UI */}
              {isFailed && (
                <div className="p-4 bg-[#FFF8F7] border-2 border-ink rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-[#B91C1C]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider">Save Failed</span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {entry.failure_reason || copy.failures.transient}
                  </p>
                  {isRetryable && entry.permalink && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        api.importReel(entry.permalink!);
                        refetch();
                      }}
                      leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Retry Save
                    </Button>
                  )}
                </div>
              )}

              {/* Summary Bullets & Extracted Details */}
              {entry.summary && entry.summary.length > 0 && (
                <div className="space-y-3 bg-white p-5 rounded-2xl border-2 border-ink sticker-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h2 className="font-fraunces font-bold text-sm text-ink uppercase tracking-wider">
                        Takeaways & Details
                      </h2>
                      {entry.summary.length > 4 && (
                        <span className="px-2 py-0.5 rounded-full bg-canvas border border-ink text-[10px] font-bold text-ink">
                          {entry.summary.length} items
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-ink bg-canvas hover:bg-white text-xs font-bold text-ink hover:text-accent transition-colors cursor-pointer"
                      title="Copy all details to clipboard"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy List</span>
                        </>
                      )}
                    </button>
                  </div>
                  <ul className="space-y-2.5 text-sm text-ink leading-relaxed">
                    {entry.summary.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-accent font-bold mt-0.5 shrink-0">✦</span>
                        <span className="break-words">{renderFormattedText(bullet)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* In Collections Chips */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    In Collections
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddCollectionOpen(!isAddCollectionOpen)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#9A3412] hover:text-[#7C2D12] hover:underline cursor-pointer focus-ring rounded-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to folder</span>
                  </button>
                </div>

                {collectionActionError && (
                  <div className="p-2 bg-[#FFF0ED] border border-[#D9381E] rounded-lg text-xs font-bold text-[#D9381E]">
                    {collectionActionError}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {entry.collections && entry.collections.length > 0 ? (
                    entry.collections.map((col) => {
                      const pastelBg = getCollectionBgColor(col.name, col.id);
                      return (
                        <span
                          key={col.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-ink text-xs font-bold text-ink shadow-xs"
                          style={{ backgroundColor: pastelBg }}
                        >
                          <span>{col.name}</span>
                          <button
                            type="button"
                            onClick={() => removeCollectionMutation.mutate(col.id)}
                            disabled={removeCollectionMutation.isPending}
                            aria-label={`Remove from ${col.name}`}
                            className="p-0.5 rounded-full hover:bg-black/10 cursor-pointer disabled:opacity-50 transition-opacity"
                          >
                            <X className="w-3 h-3 text-ink" />
                          </button>
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-xs text-ink-muted italic">
                      Filed in Inbox (no collections assigned)
                    </span>
                  )}
                </div>

                {/* Add to collection popover */}
                {isAddCollectionOpen && (
                  <div className="p-3 bg-white border-2 border-ink rounded-xl shadow-lg space-y-2 mt-2 animate-in fade-in duration-100">
                    <input
                      type="text"
                      placeholder="Search collections..."
                      value={collectionSearch}
                      onChange={(e) => setCollectionSearch(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-ink rounded-lg bg-canvas text-ink focus-ring"
                    />
                    <div className="max-h-36 overflow-y-auto space-y-1">
                      {availableCollections.length > 0 ? (
                        availableCollections.map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => addCollectionMutation.mutate(col.id)}
                            disabled={addCollectionMutation.isPending}
                            className="w-full text-left px-2.5 py-1.5 rounded-md text-xs font-bold hover:bg-canvas flex items-center justify-between cursor-pointer disabled:opacity-50 transition-colors"
                          >
                            <span>{col.name}</span>
                            <Plus className="w-3 h-3 text-ink-muted" />
                          </button>
                        ))
                      ) : (
                        <p className="text-xs text-ink-muted text-center py-2">
                          No available collections
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className="px-2.5 py-1 rounded-full bg-white border border-ink text-xs font-bold text-ink hover:bg-canvas transition-colors cursor-pointer"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Transcript / Slide Text Toggle */}
              {(entry.transcript || entry.visual_summary) && (
                <div className="border-2 border-ink rounded-2xl bg-white overflow-hidden sticker-shadow">
                  <button
                    type="button"
                    onClick={() => setShowTranscript(!showTranscript)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left font-fraunces font-bold text-sm text-ink hover:bg-canvas transition-colors cursor-pointer"
                  >
                    <span>Transcript & Notes</span>
                    {showTranscript ? (
                      <ChevronUp className="w-4 h-4 text-ink-muted" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-ink-muted" />
                    )}
                  </button>

                  {showTranscript && (
                    <div className="p-5 border-t border-ink/10 space-y-3 bg-[#FAF7F0] text-xs font-sans leading-relaxed text-ink max-h-64 overflow-y-auto">
                      {entry.transcript && (
                        <div>
                          <span className="font-bold uppercase tracking-wider text-ink-muted block mb-1">
                            Audio Transcript
                          </span>
                          <p className="whitespace-pre-wrap">{entry.transcript}</p>
                        </div>
                      )}
                      {entry.visual_summary && (
                        <div className="pt-2 border-t border-ink/10">
                          <span className="font-bold uppercase tracking-wider text-ink-muted block mb-1">
                            Visual Summary
                          </span>
                          <p>{entry.visual_summary}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t-2 border-ink bg-white flex items-center justify-between gap-3 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="text-[#D9381E] hover:bg-[#FFF0ED]"
            leftIcon={<Trash2 className="w-4 h-4 text-[#D9381E]" />}
          >
            {copy.actions.removeSave}
          </Button>

          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        title="Remove save?"
        description="This will permanently remove this reel from your personal lore and collections."
        confirmText="Remove"
        isDestructive={true}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
    </>
  );
}
