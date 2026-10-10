import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Wordmark } from '../components/ui/Wordmark';
import { AskBar } from '../components/ui/AskBar';
import { CollectionTile } from '../components/ui/CollectionTile';
import { ReelCard } from '../components/ui/ReelCard';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { copy } from '../copy/en';
import type { VaultItem, CollectionItem } from '../api/types';

export function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: isAuthLoading, signOut } = useAuth();

  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [isSessionExpired, setIsSessionExpired] = useState(false);

  // If not logged in and auth finished loading, go to welcome
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthLoading, isAuthenticated, navigate]);

  // Query Vault items
  const {
    data: vaultData,
    isLoading: isVaultLoading,
    error: vaultError,
  } = useQuery({
    queryKey: ['vault', activeCollection],
    queryFn: async () => {
      try {
        return await api.getVault({
          collection: activeCollection || undefined,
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
    enabled: isAuthenticated,
    // First-run polling: if vault is empty, refetch every 4s
    refetchInterval: (query) => {
      const items = query.state.data?.items;
      return items && items.length === 0 ? 4000 : false;
    },
    refetchOnWindowFocus: true,
  });

  // Query Collections
  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.getCollections(),
    enabled: isAuthenticated,
  });

  const items: VaultItem[] = vaultData?.items || [];
  const collections: CollectionItem[] = collectionsData?.collections || [];
  const totalSaves = vaultData?.pagination.total ?? items.length;
  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'there';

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

  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-accent selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md border-b-2 border-ink px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        <Wordmark size="md" />

        {/* Global AskBar */}
        <div className="flex-1 max-w-xl mx-auto">
          <AskBar
            placeholder="Ask your lore or search your saves..."
            onSearch={(q) => alert('Search: ' + q)}
            onAsk={(q) => alert('Ask: ' + q)}
          />
        </div>

        {/* Profile / Menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="cursor-pointer"
          >
            <Avatar name={firstName} size="md" />
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Offline indicator if navigator is offline */}
        {!navigator.onLine && (
          <Banner
            variant="offline"
            title="You're offline."
            message="Showing your cached lore. New saves will sync when reconnected."
          />
        )}

        {/* User Greeting & Stats */}
        <div className="flex items-baseline justify-between">
          <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
            {copy.home.greeting(firstName)} · {copy.home.savesCount(totalSaves)}
          </h2>
        </div>

        {/* Tile Row: Pinned Inbox First */}
        <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-none">
          <CollectionTile
            id="inbox"
            name="Inbox"
            reelCount={items.filter((i) => i.collections.length === 0).length}
            isSelected={activeCollection === 'inbox'}
            onClick={() =>
              setActiveCollection((prev) => (prev === 'inbox' ? null : 'inbox'))
            }
          />
          {collections.map((col) => (
            <CollectionTile
              key={col.id}
              id={col.id}
              name={col.name}
              categoryKey={col.system_category}
              reelCount={col.reel_count}
              isSelected={activeCollection === col.id}
              onClick={() =>
                setActiveCollection((prev) => (prev === col.id ? null : col.id))
              }
            />
          ))}
        </div>

        {/* FIRST-RUN HOME (Zero Saves) */}
        {!isVaultLoading && items.length === 0 && !activeCollection && (
          <section className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-12 sticker-shadow text-center max-w-xl mx-auto my-8">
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

        {/* VAULT GRID */}
        {items.length > 0 && (
          <section className="space-y-4">
            <h3 className="font-fraunces text-xl font-bold text-ink">
              {activeCollection
                ? `${collections.find((c) => c.id === activeCollection)?.name || 'Collection'} · ${items.length}`
                : copy.home.recentlySaved}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {items.map((item) => (
                <ReelCard
                  key={item.vault_entry_id}
                  item={item}
                  onClick={() => alert('View save detail: ' + item.title)}
                />
              ))}
            </div>
          </section>
        )}

        {vaultError && (
          <Banner
            variant="error"
            title="Failed to load saves."
            message="Something went wrong connecting to the lore database. Please try refreshing."
          />
        )}
      </main>
    </div>
  );
}
