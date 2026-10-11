import { useState, useEffect } from 'react';
import { X, Folder, Trash2, Edit2, Plus } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { CategoryIcon } from '../ui/CategoryIcon';
import { getCollectionBgColor } from '../../design/collectionColors';
import type { CollectionItem } from '../../api/types';

interface ManageCollectionsLayerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCollection: (collectionId: string) => void;
  onOpenCreateNew: () => void;
}

export function ManageCollectionsLayer({
  isOpen,
  onClose,
  onSelectCollection,
  onOpenCreateNew,
}: ManageCollectionsLayerProps) {
  const queryClient = useQueryClient();
  const [editingCollection, setEditingCollection] = useState<CollectionItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !editingCollection && !deletingId) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingCollection, deletingId, onClose]);

  const { data, isLoading } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.getCollections(),
    enabled: isOpen,
  });

  const collections: CollectionItem[] = data?.collections || [];

  // Mutation: Rename collection
  const renameMutation = useMutation({
    mutationFn: async () => {
      if (!editingCollection || !renameValue.trim()) return;
      await api.updateCollection(editingCollection.id, { name: renameValue.trim() });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      setEditingCollection(null);
      setRenameValue('');
    },
  });

  // Mutation: Delete collection
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.deleteCollection(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      setDeletingId(null);
    },
  });

  const visibleCollections = collections.filter((c) => c.reel_count > 0);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Layer Container */}
      <aside
        className="fixed z-50 inset-y-0 right-0 w-full sm:max-w-md bg-canvas border-l-2 border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Manage collections"
      >
        {/* Header */}
        <header className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-fraunces font-bold text-lg text-ink">
              All Collections
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink">
              {collections.filter((c) => c.reel_count > 0).length}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close collections manager"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Collections List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Your Folders
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenCreateNew}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              New
            </Button>
          </div>

          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-16 bg-white border-2 border-ink rounded-2xl animate-pulse"
                />
              ))}
            </div>
          )}

          {visibleCollections.length === 0 && !isLoading && (
            <div className="bg-white border-2 border-ink rounded-2xl p-8 text-center sticker-shadow space-y-3 my-4">
              <div className="w-12 h-12 rounded-full bg-canvas border-2 border-ink flex items-center justify-center mx-auto text-ink-muted">
                <Folder className="w-5 h-5 text-ink" />
              </div>
              <h4 className="font-fraunces text-lg font-bold text-ink">No folders with saves yet</h4>
              <p className="font-sans text-xs text-ink-muted leading-relaxed max-w-xs mx-auto">
                When you forward reels to @relore.ai or save them by link, they will be organized into folders here.
              </p>
              <div className="pt-2">
                <Button variant="secondary" size="sm" onClick={onOpenCreateNew} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Create a custom folder
                </Button>
              </div>
            </div>
          )}

          {visibleCollections.map((col) => {
            const isSystem = col.type === 'system';
            const pastelBg = getCollectionBgColor(col.name, col.id);

            return (
              <div
                key={col.id}
                className="p-4 bg-white border-2 border-ink rounded-2xl sticker-shadow flex items-center justify-between gap-3 group hover:bg-[#FAF7F0] transition-colors"
              >
                {/* Clickable collection info */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection(col.id);
                  }}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer focus-ring rounded-lg p-1"
                >
                  <div
                    className="w-10 h-10 rounded-xl border-2 border-ink flex items-center justify-center shrink-0 shadow-xs"
                    style={{ backgroundColor: pastelBg }}
                  >
                    {col.system_category ? (
                      <CategoryIcon name={col.system_category} size={20} />
                    ) : (
                      <Folder className="w-4 h-4 text-ink" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-sans font-bold text-sm text-ink truncate">
                      {col.name}
                    </h4>
                    <span className="text-xs text-ink-muted">
                      {col.reel_count} {col.reel_count === 1 ? 'save' : 'saves'}
                    </span>
                  </div>
                </button>

                {/* Management Actions (only custom collections can be renamed or deleted) */}
                {!isSystem && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCollection(col);
                        setRenameValue(col.name);
                      }}
                      title="Rename collection"
                      aria-label={`Rename ${col.name}`}
                      className="p-1.5 rounded-lg hover:bg-black/5 text-ink cursor-pointer focus-ring"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-ink-muted" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingId(col.id)}
                      title="Delete collection"
                      aria-label={`Delete ${col.name}`}
                      className="p-1.5 rounded-lg hover:bg-[#FFF0ED] text-[#D9381E] cursor-pointer focus-ring"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="p-4 border-t-2 border-ink bg-white flex justify-end shrink-0">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </footer>
      </aside>

      {/* Rename Dialog */}
      <Dialog
        isOpen={!!editingCollection}
        onClose={() => setEditingCollection(null)}
        title="Rename collection"
        description="Enter a new name for this collection."
        confirmText="Save Name"
        isLoading={renameMutation.isPending}
        onConfirm={() => renameMutation.mutate()}
      >
        <div className="py-2">
          <Input
            label="Name"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
          />
        </div>
      </Dialog>

      {/* Delete Collection Dialog */}
      <Dialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete collection?"
        description="The folder will be deleted, but all saved reels inside will remain safe in your lore."
        confirmText="Delete Folder"
        isDestructive={true}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deletingId && deleteMutation.mutate(deletingId)}
      />
    </>
  );
}
