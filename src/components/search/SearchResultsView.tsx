import { useMemo, useState } from 'react';
import { X, Sparkles, AlertCircle, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '../../api/client';
import { ReelCard } from '../ui/ReelCard';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';
import { copy } from '../../copy/en';
import type { VaultItem } from '../../api/types';

interface SearchResultsViewProps {
  queryText: string;
  onClearSearch: () => void;
  onOpenSaveDetail: (vaultId: string) => void;
  onOpenAskWithQuery: (q: string) => void;
  onOpenAddLink: () => void;
}

export function SearchResultsView({
  queryText,
  onClearSearch,
  onOpenSaveDetail,
  onOpenAskWithQuery,
  onOpenAddLink,
}: SearchResultsViewProps) {
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['search', queryText],
    queryFn: () => api.search(queryText),
    enabled: !!queryText.trim(),
    staleTime: 60000,
  });

  const rawResults: VaultItem[] = useMemo(() => data?.results || [], [data?.results]);

  // Extract collections present across search results
  const availableCollections = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const item of rawResults) {
      for (const col of item.collections) {
        if (!map.has(col.id)) {
          map.set(col.id, { id: col.id, name: col.name, count: 0 });
        }
        map.get(col.id)!.count++;
      }
    }
    return Array.from(map.values());
  }, [rawResults]);

  // Client-side collection filtering over search results
  const filteredResults = useMemo(() => {
    if (!selectedCollectionId) return rawResults;
    return rawResults.filter((item) =>
      item.collections.some((c) => c.id === selectedCollectionId)
    );
  }, [rawResults, selectedCollectionId]);

  const isRateLimited = error instanceof ApiError && error.statusCode === 429;

  return (
    <section className="space-y-6">
      {/* Search Header Banner */}
      <div className="bg-white border-2 border-ink rounded-[28px] p-6 sm:p-8 sticker-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Semantic Search
            </span>
          </div>
          <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink">
            {isLoading ? (
              'Searching your lore...'
            ) : (
              <>
                {rawResults.length} {rawResults.length === 1 ? 'match' : 'matches'} for{' '}
                <span className="text-accent">“{queryText}”</span>
              </>
            )}
          </h2>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Ask About These ✦ Button per PRD 5.6 */}
          <Button
            variant="secondary"
            size="md"
            onClick={() => onOpenAskWithQuery(queryText)}
            leftIcon={<Sparkles className="w-4 h-4 text-accent" />}
          >
            Ask about these ✦
          </Button>

          {/* Clear Search */}
          <Button
            variant="ghost"
            size="md"
            onClick={onClearSearch}
            leftIcon={<X className="w-4 h-4" />}
          >
            Clear search
          </Button>
        </div>
      </div>

      {/* Collection Filter Chips over Search Results */}
      {!isLoading && availableCollections.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCollectionId(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 border-ink transition-colors cursor-pointer select-none ${
              selectedCollectionId === null
                ? 'bg-ink text-white'
                : 'bg-white text-ink hover:bg-canvas'
            }`}
          >
            All matches ({rawResults.length})
          </button>

          {availableCollections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() =>
                setSelectedCollectionId((prev) => (prev === col.id ? null : col.id))
              }
              className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 border-ink transition-colors cursor-pointer select-none flex items-center gap-1.5 ${
                selectedCollectionId === col.id
                  ? 'bg-ink text-white'
                  : 'bg-white text-ink hover:bg-canvas'
              }`}
            >
              <span>{col.name}</span>
              <span className="text-[10px] opacity-75">({col.count})</span>
            </button>
          ))}
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white border-2 border-ink rounded-[24px] p-4 space-y-3 sticker-shadow"
            >
              <Skeleton className="w-full aspect-[4/5] rounded-xl" />
              <Skeleton className="h-5 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
            </div>
          ))}
        </div>
      )}

      {/* Error / Rate Limited */}
      {error && !isLoading && (
        <div className="bg-[#FFF8F7] border-2 border-ink rounded-[28px] p-8 sticker-shadow text-center max-w-lg mx-auto space-y-4">
          <AlertCircle className="w-10 h-10 text-[#B91C1C] mx-auto" />
          <h3 className="font-fraunces text-xl font-bold text-ink">
            {isRateLimited ? copy.failures.rate_limited : 'Search unavailable'}
          </h3>
          <p className="text-sm text-ink-muted">
            {isRateLimited
              ? "You've made too many search queries. Please wait a bit before searching again."
              : 'Could not connect to knowledge search. Please check your connection and retry.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
            <Button variant="secondary" onClick={() => refetch()}>
              Try again
            </Button>
            <Button variant="primary" onClick={onClearSearch}>
              Back to all saves
            </Button>
          </div>
        </div>
      )}

      {/* No Results Empty State */}
      {!isLoading && !error && filteredResults.length === 0 && (
        <div className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-12 sticker-shadow text-center max-w-lg mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#EFE8D8] border-2 border-ink flex items-center justify-center mx-auto sticker-shadow">
            <span className="text-3xl text-accent">✦</span>
          </div>
          <div>
            <h3 className="font-fraunces text-2xl font-bold text-ink mb-2">
              {copy.home.noResults}
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Nothing in your saved lore matched “{queryText}”. Try checking another folder, asking a broader question, or adding a new link.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Button
              variant="primary"
              onClick={onOpenAddLink}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add a link
            </Button>
            <Button
              variant="secondary"
              onClick={() => onOpenAskWithQuery(queryText)}
              leftIcon={<Sparkles className="w-4 h-4 text-accent" />}
            >
              Ask anyway
            </Button>
          </div>
        </div>
      )}

      {/* Search Results Grid */}
      {!isLoading && !error && filteredResults.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {filteredResults.map((item, idx) => (
            <div key={item.vault_entry_id} className="relative group">
              {/* "Best match" badge on the top result */}
              {idx === 0 && (
                <div className="absolute -top-2.5 left-4 z-10">
                  <Badge variant="accent" className="shadow-sm">
                    ✦ Best match
                  </Badge>
                </div>
              )}

              <ReelCard
                item={item}
                onClick={() => onOpenSaveDetail(item.vault_entry_id)}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
