import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, ArrowLeft, Folder } from 'lucide-react';
import { Wordmark } from '../components/ui/Wordmark';
import { AskBar } from '../components/ui/AskBar';
import { CollectionTile } from '../components/ui/CollectionTile';
import { ReelCard } from '../components/ui/ReelCard';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { Toast } from '../components/ui/Toast';
import { ReelDetailLayer } from '../components/reel/ReelDetailLayer';
import { AddLinkDialog } from '../components/reel/AddLinkDialog';
import { NewCollectionDialog } from '../components/collection/NewCollectionDialog';
import { ManageCollectionsLayer } from '../components/collection/ManageCollectionsLayer';
import { SearchResultsView } from '../components/search/SearchResultsView';
import { AskLayer } from '../components/ask/AskLayer';
import { ProfileSettingsLayer } from '../components/profile/ProfileSettingsLayer';
import { MobileBottomBar } from '../components/ui/MobileBottomBar';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { copy } from '../copy/en';
import type { VaultItem, CollectionItem } from '../api/types';

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isAuthLoading, signOut } = useAuth();

  // URL Layer state
  const activeCollection = searchParams.get('c');
  const activeSaveId = searchParams.get('save');
  const isAddOpen = searchParams.get('add') === '1';
  const isNewOpen = searchParams.get('new') === '1';
  const isCollectionsOpen = searchParams.get('collections') === '1';
  const activeTag = searchParams.get('tag');
  const searchQuery = searchParams.get('q') || '';
  const isAskOpen = searchParams.get('ask') === '1';
  const askInitialQuery = searchParams.get('ask_q');
  const isSettingsOpen = searchParams.get('settings') === '1' || searchParams.get('profile') === '1';

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSessionExpired, setIsSessionExpired] = useState(false);

  // If not logged in and auth finished loading, go to welcome
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthLoading, isAuthenticated, navigate]);

  // Global Keyboard shortcuts: Escape closes layers, / focuses ask
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus ask shortcut '/' when not typing in an input
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault();
        const inputEl = document.querySelector('input[type="text"]') as HTMLInputElement | null;
        inputEl?.focus();
        return;
      }

      if (e.key === 'Escape') {
        if (isAskOpen || activeSaveId || isAddOpen || isNewOpen || isCollectionsOpen || isSettingsOpen || searchQuery) {
          e.preventDefault();
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (isSettingsOpen) {
              next.delete('settings');
              next.delete('profile');
              return next;
            }
            if (isAskOpen) {
              next.delete('ask');
              next.delete('ask_q');
              return next;
            }
            if (activeSaveId) {
              next.delete('save');
              return next;
            }
            if (isAddOpen) {
              next.delete('add');
              next.delete('url');
              return next;
            }
            if (isNewOpen) {
              next.delete('new');
              return next;
            }
            if (isCollectionsOpen) {
              next.delete('collections');
              return next;
            }
            if (searchQuery) {
              next.delete('q');
              return next;
            }
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAskOpen, activeSaveId, isAddOpen, isNewOpen, isCollectionsOpen, isSettingsOpen, searchQuery, setSearchParams]);

  // Infinite Vault Items Query
  const {
    data: vaultInfiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isVaultLoading,
    refetch: refetchVault,
    error: vaultError,
  } = useInfiniteQuery({
    queryKey: ['vault', activeCollection, activeTag],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await api.getVault({
          collection: activeCollection || undefined,
          tag: activeTag || undefined,
          page: pageParam,
          limit: 20,
        });
      } catch (err: unknown) {
        const errorObj = err as { statusCode?: number };
        if (errorObj?.statusCode === 401) {
          setIsSessionExpired(true);
        }
        throw err;
      }
    },
    getNextPageParam: (lastPage) => {
      const pagination = lastPage.pagination;
      if (pagination && pagination.page < pagination.totalPages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: isAuthenticated,
    refetchOnWindowFocus: true,
  });

  // Query Collections
  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.getCollections(),
    enabled: isAuthenticated,
  });

  // Flatten infinite items
  const items: VaultItem[] = useMemo(() => {
    return vaultInfiniteData?.pages.flatMap((page) => page.items) || [];
  }, [vaultInfiniteData]);

  const collections: CollectionItem[] = collectionsData?.collections || [];
  const visibleCollections = useMemo(() => {
    return collections.filter(
      (col) => col.reel_count > 0 || col.id === activeCollection
    );
  }, [collections, activeCollection]);
  const totalSaves = vaultInfiniteData?.pages[0]?.pagination.total ?? items.length;
  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  // Processing Items Backoff Auto-refresh
  const hasProcessingItems = items.some(
    (i) => i.status === 'pending' || i.status === 'running'
  );

  useEffect(() => {
    if (!hasProcessingItems) return;

    const startTime = Date.now();
    let timer: number;

    const schedulePoll = () => {
      const elapsedSec = (Date.now() - startTime) / 1000;
      if (elapsedSec > 300) return; // Back off stop after 5 min

      const interval = elapsedSec < 60 ? 3000 : 8000;
      timer = window.setTimeout(() => {
        refetchVault();
        queryClient.invalidateQueries({ queryKey: ['collections'] });
        schedulePoll();
      }, interval);
    };

    schedulePoll();
    return () => clearTimeout(timer);
  }, [hasProcessingItems, refetchVault, queryClient]);

  // First-run Home polling: check every 4s if vault is empty
  useEffect(() => {
    if (isVaultLoading || items.length > 0 || activeCollection || activeTag) return;

    const timer = setInterval(() => {
      refetchVault();
    }, 4000);

    return () => clearInterval(timer);
  }, [isVaultLoading, items.length, activeCollection, activeTag, refetchVault]);

  // Retry Mutation for failed cards
  const retryMutation = useMutation({
    mutationFn: async (targetPermalink: string) => {
      return await api.importReel(targetPermalink);
    },
    onSuccess: () => {
      refetchVault();
      setToastMessage(copy.actions.savingToast);
    },
  });

  // URL State Mutators
  const handleToggleCollection = (colId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (next.get('c') === colId) {
        next.delete('c');
      } else {
        next.set('c', colId);
      }
      return next;
    });
  };

  const handleOpenSaveDetail = (vaultId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('save', vaultId);
      return next;
    });
  };

  const handleCloseSaveDetail = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('save');
      return next;
    });
  };

  const handleOpenAddLink = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('add', '1');
      return next;
    });
  };

  const handleCloseAddLink = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('add');
      next.delete('url');
      return next;
    });
  };

  const handleOpenNewCollection = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('new', '1');
      return next;
    });
  };

  const handleCloseNewCollection = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('new');
      return next;
    });
  };

  const handleOpenManageCollections = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('ask');
      next.delete('ask_q');
      next.delete('settings');
      next.delete('profile');
      next.set('collections', '1');
      return next;
    });
  };

  const handleOpenFolder = (colId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('collections', '1');
      next.set('c', colId);
      return next;
    });
  };

  const handleCloseManageCollections = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('collections');
      next.delete('c');
      return next;
    });
  };

  const handleSelectTag = (tag: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tag', tag);
      return next;
    });
  };

  const handleClearTag = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('tag');
      return next;
    });
  };

  const handleSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (next.get('q') === trimmed) return prev;
      next.set('q', trimmed);
      return next;
    });
  };

  const handleClearSearch = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('q');
      return next;
    });
  };

  const handleOpenAsk = (initialQ?: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('collections');
      next.delete('settings');
      next.delete('profile');
      next.set('ask', '1');
      if (initialQ && initialQ.trim()) {
        next.set('ask_q', initialQ.trim());
      }
      return next;
    });
  };

  const handleCloseAsk = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('ask');
      next.delete('ask_q');
      return next;
    });
  };

  const handleOpenSettings = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('ask');
      next.delete('ask_q');
      next.delete('collections');
      next.set('settings', '1');
      return next;
    });
  };

  const handleCloseSettings = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('settings');
      next.delete('profile');
      return next;
    });
  };

  // Inbox count: saves with 0 collections
  const inboxCount = items.filter((i) => i.collections.length === 0).length;

  if (isSessionExpired) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center">
        <Wordmark size="lg" className="mb-6" />
        <div className="bg-white border-2 border-ink rounded-[28px] p-8 max-w-md w-full sticker-shadow">
          <h2 className="font-fraunces text-2xl font-bold mb-2">Session expired</h2>
          <p className="text-sm text-ink-muted mb-6 leading-relaxed">
            Your secure login session has expired. Please sign in again to access your personal lore.
          </p>
          <Button variant="primary" onClick={() => signOut()}>
            Sign in again
          </Button>
        </div>
      </div>
    );
  }

  // Active collection label
  const activeCollectionObject = collections.find((c) => c.id === activeCollection);
  const activeTitle = activeCollection === 'inbox'
    ? 'Inbox'
    : activeCollectionObject?.name || null;

  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-accent selection:text-white pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b-2 border-ink px-4 sm:px-8 py-3">
        <h1 className="sr-only">Relore - Personal Reel Vault & Lore</h1>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="cursor-pointer focus-ring rounded-lg text-left inline-flex items-center"
            aria-label="Go to home"
          >
            <Wordmark size="md" />
          </button>

          {/* Desktop/Tablet Global AskBar */}
          <div className="hidden sm:block flex-1 max-w-xl mx-auto">
            <AskBar
              defaultValue={searchQuery}
              placeholder={copy.home.searchPlaceholder}
              onSearch={handleSearch}
              onAsk={handleOpenAsk}
              onClear={handleClearSearch}
            />
          </div>

          {/* Profile & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden lg:block">
              <Button
                variant="primary"
                size="sm"
                onClick={handleOpenAddLink}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                {copy.home.addSaveButton}
              </Button>
            </div>

            <button
              type="button"
              onClick={handleOpenSettings}
              title="Profile and settings"
              aria-label="Open profile and settings"
              className="cursor-pointer focus-ring rounded-full"
            >
              <Avatar name={firstName} size="md" />
            </button>
          </div>
        </div>

        {/* Mobile AskBar on row 2 */}
        <div className="sm:hidden mt-2.5">
          <AskBar
            defaultValue={searchQuery}
            placeholder={copy.home.searchPlaceholder}
            onSearch={handleSearch}
            onAsk={handleOpenAsk}
            onClear={handleClearSearch}
          />
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Offline indicator if navigator is offline */}
        {!navigator.onLine && (
          <Banner
            variant="offline"
            title="You're offline."
            message="Showing your cached lore. New saves will sync when reconnected."
          />
        )}

        {searchQuery ? (
          <SearchResultsView
            queryText={searchQuery}
            onClearSearch={handleClearSearch}
            onOpenSaveDetail={handleOpenSaveDetail}
            onOpenAskWithQuery={handleOpenAsk}
            onOpenAddLink={handleOpenAddLink}
          />
        ) : (
          <>
            {/* User Greeting & Stats */}
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
                {copy.home.greeting(firstName)} · {copy.home.savesCount(totalSaves)}
              </h2>

              {/* Active Tag indicator */}
              {activeTag && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-ink rounded-full text-xs font-bold text-ink sticker-shadow">
                  <span>Filtered by #{activeTag}</span>
                  <button
                    type="button"
                    onClick={handleClearTag}
                    className="hover:text-accent cursor-pointer"
                    aria-label="Clear tag filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Tile Row: Pinned Inbox First, User Intent, System Categories, See all */}
            <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-none snap-x snap-mandatory">
              {/* Pinned Inbox - shown only if there are items needing attention */}
              {(inboxCount > 0 || activeCollection === 'inbox') && (
                <div className="snap-start shrink-0">
                  <CollectionTile
                    id="inbox"
                    name="Inbox"
                    reelCount={inboxCount}
                    isSelected={activeCollection === 'inbox'}
                    onClick={() => handleToggleCollection('inbox')}
                  />
                </div>
              )}

              {/* Collections List */}
              {visibleCollections.map((col) => (
                <div key={col.id} className="snap-start shrink-0">
                  <CollectionTile
                    id={col.id}
                    name={col.name}
                    categoryKey={col.system_category}
                    reelCount={col.reel_count}
                    isSelected={activeCollection === col.id}
                    onClick={() => handleOpenFolder(col.id)}
                  />
                </div>
              ))}

              {/* See All Tile Button */}
              <div className="snap-start shrink-0">
                <button
                  type="button"
                  onClick={handleOpenManageCollections}
                  className="px-5 py-3 rounded-2xl border-2 border-dashed border-ink bg-white/70 hover:bg-white text-xs font-bold text-ink transition-all flex items-center justify-center min-w-[90px] h-[72px] sticker-shadow cursor-pointer focus-ring"
                >
                  See all ✦
                </button>
              </div>
            </div>

            {/* FIRST-RUN HOME (Zero Saves) */}
            {!isVaultLoading && items.length === 0 && !activeCollection && !activeTag && (
              <section className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-12 sticker-shadow text-center max-w-xl mx-auto my-8 animate-in fade-in duration-200">
                <div className="w-16 h-16 rounded-full bg-[#FFEAA7] border-2 border-ink flex items-center justify-center mx-auto mb-4 sticker-shadow">
                  <span className="text-3xl text-accent">✦</span>
                </div>
                <h3 className="font-fraunces text-2xl sm:text-3xl font-bold mb-2">
                  Send your first reel
                </h3>
                <p className="font-sans text-sm text-ink-muted mb-6 leading-relaxed">
                  Open Instagram and forward any reel or post to <strong>@relore.ai</strong>. We will automatically transcribe, tag, and organize it here.
                </p>

                <ol className="text-left font-sans text-sm space-y-3 bg-canvas p-5 rounded-2xl border-2 border-ink mb-6">
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0">
                      1
                    </span>
                    <span>Find any reel you like on Instagram</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0">
                      2
                    </span>
                    <span>Tap Share and select <strong>@relore.ai</strong></span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-xs font-bold shrink-0">
                      3
                    </span>
                    <span>Watch it appear in your lore in seconds</span>
                  </li>
                </ol>

                <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#9A3412]">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent animate-ping" />
                  <span>Listening for incoming saves (checking every 4s)...</span>
                </div>
              </section>
            )}

            {/* Dedicated Folder Header Banner */}
            {activeCollection && (
              <div className="bg-white border-2 border-ink rounded-[24px] p-5 sm:p-6 sticker-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-150">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleCollection(activeCollection)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-ink bg-canvas hover:bg-[#FAF0DD] text-xs font-bold text-ink transition-colors cursor-pointer active-press focus-ring shrink-0"
                    aria-label="Back to all saves"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All saves</span>
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-fraunces text-xl sm:text-2xl font-bold text-ink truncate">
                        {activeTitle}
                      </h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink text-ink shrink-0">
                        {items.length} {items.length === 1 ? 'save' : 'saves'}
                      </span>
                    </div>
                    {activeCollectionObject?.description && (
                      <p className="font-sans text-xs text-ink-muted truncate mt-0.5">
                        {activeCollectionObject.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleOpenAddLink}
                    leftIcon={<Plus className="w-4 h-4" />}
                  >
                    Add save
                  </Button>
                </div>
              </div>
            )}

            {/* Empty Folder State */}
            {!isVaultLoading && items.length === 0 && activeCollection && (
              <section className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-12 sticker-shadow text-center max-w-lg mx-auto my-6 animate-in fade-in duration-150 space-y-4">
                <div className="w-14 h-14 rounded-full bg-canvas border-2 border-ink flex items-center justify-center mx-auto text-ink-muted">
                  <Folder className="w-6 h-6 text-ink" />
                </div>
                <h3 className="font-fraunces text-2xl font-bold text-ink">
                  No saves in {activeTitle} yet
                </h3>
                <p className="font-sans text-sm text-ink-muted leading-relaxed">
                  Paste any Instagram link or forward reels to <strong>@relore.ai</strong> to organize them into this folder.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <Button variant="primary" onClick={handleOpenAddLink} leftIcon={<Plus className="w-4 h-4" />}>
                    Add save by link
                  </Button>
                  <Button variant="ghost" onClick={() => handleToggleCollection(activeCollection)}>
                    View all saves
                  </Button>
                </div>
              </section>
            )}

            {/* VAULT GRID */}
            {(items.length > 0 || isVaultLoading) && (
              <section className="space-y-4">
                {!activeCollection && (
                  <div className="flex items-center justify-between">
                    <h3 className="font-fraunces text-xl font-bold text-ink">
                      {activeTag
                        ? `Tagged #${activeTag} · ${items.length}`
                        : copy.home.recentlySaved}
                    </h3>
                  </div>
                )}

                {/* Skeleton Loading State (8 cards with fixed aspect ratio, 0 CLS) */}
                {isVaultLoading && items.length === 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-white border-2 border-ink rounded-[24px] sticker-shadow overflow-hidden flex flex-col h-[340px]"
                      >
                        <div className="w-full aspect-[4/5] bg-[#EFE8D8] border-b-2 border-ink animate-pulse" />
                        <div className="p-4 space-y-2 flex-1">
                          <div className="h-4 bg-ink/10 rounded-md w-3/4 animate-pulse" />
                          <div className="h-3 bg-ink/10 rounded-md w-1/2 animate-pulse" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Populated Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                  {items.map((item) => (
                    <ReelCard
                      key={item.vault_entry_id}
                      item={item}
                      onClick={() => handleOpenSaveDetail(item.vault_entry_id)}
                      onSelectTag={handleSelectTag}
                      onRetry={() => {
                        if (item.permalink) {
                          retryMutation.mutate(item.permalink);
                        }
                      }}
                    />
                  ))}
                </div>

                {/* Infinite Scroll trigger / Load More */}
                {hasNextPage && (
                  <div className="pt-8 text-center">
                    <Button
                      variant="secondary"
                      onClick={() => fetchNextPage()}
                      isLoading={isFetchingNextPage}
                    >
                      {isFetchingNextPage ? 'Loading more saves...' : 'Load more saves'}
                    </Button>
                  </div>
                )}
              </section>
            )}

            {/* Error Banner */}
            {vaultError && (
              <Banner
                variant="error"
                title="Failed to load saves."
                message="Something went wrong connecting to the lore database. Please try refreshing."
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Floating Pill Navigation */}
      <MobileBottomBar
        activeTab={
          isAskOpen
            ? 'ask'
            : isCollectionsOpen
            ? 'collections'
            : isSettingsOpen
            ? 'profile'
            : 'home'
        }
        onHome={() => {
          setSearchParams(new URLSearchParams());
        }}
        onAsk={() => handleOpenAsk()}
        onAdd={handleOpenAddLink}
        onCollections={handleOpenManageCollections}
        onProfile={handleOpenSettings}
      />

      {/* Add Link Dialog (?add=1) */}
      <AddLinkDialog
        isOpen={isAddOpen}
        initialUrl={searchParams.get('url') || undefined}
        onClose={handleCloseAddLink}
        onSuccess={(msg) => setToastMessage(msg)}
      />

      {/* New Collection Dialog (?new=1) */}
      <NewCollectionDialog
        isOpen={isNewOpen}
        onClose={handleCloseNewCollection}
        onSuccess={(colName) => setToastMessage(`Created folder "${colName}" ✦`)}
      />

      {/* Manage Collections Layer (?collections=1) */}
      <ManageCollectionsLayer
        isOpen={isCollectionsOpen}
        onClose={handleCloseManageCollections}
        initialCollectionId={activeCollection}
        onOpenCreateNew={() => {
          handleCloseManageCollections();
          handleOpenNewCollection();
        }}
        onOpenSaveDetail={handleOpenSaveDetail}
        onOpenAddSave={() => handleOpenAddLink()}
      />

      {/* Ask Layer (?ask=1) */}
      <AskLayer
        isOpen={isAskOpen}
        initialQuery={askInitialQuery || searchQuery || undefined}
        activeCollectionId={activeCollection}
        activeCollectionName={activeTitle}
        onClose={handleCloseAsk}
        onOpenSaveDetail={handleOpenSaveDetail}
        onSuccessAction={(msg) => setToastMessage(msg)}
        isDetailOpen={!!activeSaveId}
      />

      {/* Reel Detail Slide-Over Layer (?save=<id>) */}
      {activeSaveId && (
        <ReelDetailLayer
          vaultId={activeSaveId}
          isBesideChat={isAskOpen}
          onClose={handleCloseSaveDetail}
          onSelectTag={(tag) => {
            handleSelectTag(tag);
            handleCloseSaveDetail();
          }}
          onDeleted={() => {
            setToastMessage(copy.actions.removedToast);
          }}
        />
      )}

      {/* Profile & Settings Layer (?settings=1) */}
      <ProfileSettingsLayer
        isOpen={isSettingsOpen}
        onClose={handleCloseSettings}
        onToast={(msg) => setToastMessage(msg)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <Toast
          id="home-toast"
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
          durationMs={3000}
        />
      )}
    </div>
  );
}
