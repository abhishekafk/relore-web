import { useState, useEffect } from 'react';
import { X, Folder, Trash2, Edit2, Plus, ArrowLeft, ChevronRight } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { ReelCard } from '../ui/ReelCard';
import { CategoryIcon } from '../ui/CategoryIcon';
import { getCollectionBgColor } from '../../design/collectionColors';
import type { CollectionItem } from '../../api/types';

interface ManageCollectionsLayerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCollection?: (collectionId: string) => void;
  onOpenCreateNew: () => void;
  onOpenSaveDetail?: (vaultId: string) => void;
  onOpenAddSave?: (collectionId?: string) => void;
  initialCollectionId?: string | null;
}

export function ManageCollectionsLayer({
  isOpen,
  onClose,
  onSelectCollection,
  onOpenCreateNew,
  onOpenSaveDetail,
  onOpenAddSave,
  initialCollectionId,
}: ManageCollectionsLayerProps) {
  const queryClient = useQueryClient();
  const [editingCollection, setEditingCollection] = useState<CollectionItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(initialCollectionId || null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedFolderId(null);
    } else if (initialCollectionId) {
      setSelectedFolderId(initialCollectionId);
    }
  }, [isOpen, initialCollectionId]);

  // Close on Escape key (if in folder, Escape returns to folders list)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !editingCollection && !deletingId) {
        if (selectedFolderId) {
          setSelectedFolderId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingCollection, deletingId, selectedFolderId, onClose]);

  const { data, isLoading } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.getCollections(),
    enabled: isOpen,
  });

  const collections: CollectionItem[] = data?.collections || [];
  const visibleCollections = collections.filter((c) => c.reel_count > 0);

  // Fetch reels for selected folder
  const { data: folderVaultData, isLoading: isFolderLoading } = useQuery({
    queryKey: ['vault', 'folder', selectedFolderId],
    queryFn: () => api.getVault({ collection: selectedFolderId!, limit: 50 }),
    enabled: isOpen && !!selectedFolderId,
  });
  const folderItems = folderVaultData?.items || [];
  const selectedFolder = collections.find((c) => c.id === selectedFolderId);
  const selectedFolderBg = selectedFolder ? getCollectionBgColor(selectedFolder.name, selectedFolder.id) : '#FFFFFF';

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
      if (selectedFolderId === deletingId) {
        setSelectedFolderId(null);
      }
      setDeletingId(null);
    },
  });

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Layer Container: wide slide-over on desktop/tablet, full-screen on mobile */}
      <aside
        className="fixed z-50 inset-y-0 right-0 w-full sm:max-w-xl md:max-w-2xl bg-canvas border-l-2 border-ink shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label={selectedFolder ? `Folder: ${selectedFolder.name}` : 'Manage collections'}
      >
        {selectedFolderId ? (
          /* INSIDE FOLDER VIEW */
          <>
            <header className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
                <button
                  type="button"
                  onClick={() => setSelectedFolderId(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-ink bg-canvas hover:bg-white text-xs font-bold text-ink transition-colors cursor-pointer active-press focus-ring shrink-0"
                  aria-label="Back to all folders"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Folders</span>
                </button>

                <div className="flex items-center gap-2 min-w-0 truncate">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-ink shrink-0"
                    style={{ backgroundColor: selectedFolderBg }}
                  />
                  <h3 className="font-fraunces font-bold text-lg text-ink truncate">
                    {selectedFolder?.name || 'Folder'}
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink text-ink shrink-0">
                    {folderItems.length}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onOpenCreateNew}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  New
                </Button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close collections manager"
                  className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {selectedFolder?.description && (
                <div className="bg-white border-2 border-ink rounded-2xl p-4 sticker-shadow text-xs font-sans text-ink leading-relaxed">
                  <span className="font-bold text-ink block mb-0.5">Folder Intent:</span>
                  <span className="text-ink-muted">{selectedFolder.description}</span>
                </div>
              )}

              {isFolderLoading && (
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="bg-white border-2 border-ink rounded-[24px] sticker-shadow h-[280px] animate-pulse"
                    />
                  ))}
                </div>
              )}

              {!isFolderLoading && folderItems.length === 0 && (
                <div className="bg-white border-2 border-ink rounded-2xl p-8 text-center sticker-shadow space-y-3 my-6">
                  <div className="w-12 h-12 rounded-full bg-canvas border-2 border-ink flex items-center justify-center mx-auto text-ink-muted">
                    <Folder className="w-5 h-5 text-ink" />
                  </div>
                  <h4 className="font-fraunces text-lg font-bold text-ink">No saves in this folder yet</h4>
                  <p className="font-sans text-xs text-ink-muted leading-relaxed max-w-xs mx-auto">
                    Forward reels to @relore.ai on Instagram or save reels by link to organize them here.
                  </p>
                  {onOpenAddSave && (
                    <div className="pt-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onOpenAddSave(selectedFolderId || undefined)}
                        leftIcon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Add save by link
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {!isFolderLoading && folderItems.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 pb-6">
                  {folderItems.map((item) => (
                    <ReelCard
                      key={item.vault_entry_id}
                      item={item}
                      onClick={() => onOpenSaveDetail?.(item.vault_entry_id)}
                      onRetry={() => {
                        if (item.permalink) {
                          api.importReel(item.permalink).then(() => {
                            queryClient.invalidateQueries({ queryKey: ['vault'] });
                          });
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <footer className="p-4 border-t-2 border-ink bg-white flex items-center justify-between shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFolderId(null)}
                leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                All Folders
              </Button>
              <Button variant="secondary" size="sm" onClick={onClose}>
                Done
              </Button>
            </footer>
          </>
        ) : (
          /* FOLDERS DIRECTORY VIEW */
          <>
            <header className="px-6 py-4 border-b-2 border-ink flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-fraunces font-bold text-lg text-ink">
                  All Collections
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-canvas border border-ink">
                  {visibleCollections.length}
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
                    {/* Clickable collection info: drills down into folder */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFolderId(col.id);
                        onSelectCollection?.(col.id);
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

                      <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-ink shrink-0 transition-transform group-hover:translate-x-0.5" />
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

            <footer className="p-4 border-t-2 border-ink bg-white flex justify-end shrink-0">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Done
              </Button>
            </footer>
          </>
        )}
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
