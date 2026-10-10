import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Plus, ArrowLeft, Loader2 } from 'lucide-react';
import { Wordmark } from '../../components/ui/Wordmark';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { copy } from '../../copy/en';
import { getCollectionBgColor } from '../../design/collectionColors';

interface FolderOption {
  id: string;
  name: string;
  description: string;
  isCustom?: boolean;
}

export function FoldersPage() {
  const navigate = useNavigate();
  const { setOnboarded } = useAuth();

  const [selectedIds, setSelectedIds] = useState<string[]>(['Recreate someday', 'Try this week']);
  const [customFolders, setCustomFolders] = useState<FolderOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Custom folder dialog
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const presets: FolderOption[] = copy.onboarding.presets.map((p) => ({
    id: p.name,
    name: p.name,
    description: p.description,
  }));

  const allFolders = [...presets, ...customFolders];

  const toggleFolder = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateCustom = () => {
    if (!customName.trim()) {
      setCustomError('Please enter a folder name.');
      return;
    }
    const newOption: FolderOption = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      description: customDesc.trim() || 'Custom intent folder',
      isCustom: true,
    };
    setCustomFolders((prev) => [...prev, newOption]);
    setSelectedIds((prev) => [...prev, newOption.id]);
    setCustomName('');
    setCustomDesc('');
    setCustomError(null);
    setIsCustomOpen(false);
  };

  const handleFinish = async (skip = false) => {
    try {
      setIsSubmitting(true);

      if (!skip) {
        // Create selected collections via API
        const foldersToCreate = allFolders.filter((f) => selectedIds.includes(f.id));
        for (const folder of foldersToCreate) {
          try {
            await api.createCollection({
              name: folder.name,
              description: folder.description,
            });
          } catch (err) {
            console.warn(`Failed to create collection ${folder.name}:`, err);
            // Continue with remaining collections
          }
        }
      }

      // Mark onboarded flag in Supabase user metadata
      await setOnboarded(true);

      // Advance to Home
      navigate('/', { replace: true });
    } catch (err: unknown) {
      console.error('Failed to complete onboarding:', err);
      // Fallback to home anyway so user is never trapped
      navigate('/', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-between selection:bg-accent selection:text-white">
      {/* Header */}
      <header className="w-full max-w-4xl mx-auto px-6 py-6 flex items-center justify-between border-b border-ink/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/welcome/connect')}
            aria-label="Back to step 1"
            className="p-1.5 rounded-full hover:bg-black/5 text-ink cursor-pointer focus-ring"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Wordmark size="md" />
        </div>
        <span className="text-xs font-bold font-sans px-3 py-1 bg-white border border-ink rounded-full">
          Step 2 of 2
        </span>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-2xl mx-auto px-6 py-8 flex flex-col">
        <div className="text-center mb-6">
          <h1 className="font-fraunces text-2xl sm:text-4xl font-bold tracking-tight mb-2">
            {copy.onboarding.step2Title}
          </h1>
          <p className="font-sans text-sm sm:text-base text-ink-muted leading-relaxed mb-3">
            {copy.onboarding.step2Subtitle}
          </p>
          <span className="inline-block text-xs font-bold font-sans bg-[#FFEAA7] border border-ink px-3 py-1 rounded-full text-ink">
            {copy.onboarding.topicsNotice}
          </span>
        </div>

        {/* Folder Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {allFolders.map((folder) => {
            const isSelected = selectedIds.includes(folder.id);
            const pastelBg = getCollectionBgColor(folder.name, folder.id);

            return (
              <button
                type="button"
                key={folder.id}
                onClick={() => toggleFolder(folder.id)}
                className={`relative p-5 rounded-2xl border-2 border-ink text-left flex flex-col justify-between h-36 transition-all select-none cursor-pointer focus-ring active-press ${
                  isSelected
                    ? 'sticker-shadow ring-3 ring-accent ring-offset-2 ring-offset-canvas'
                    : 'bg-white hover:bg-[#FAF6ED] opacity-90'
                }`}
                style={isSelected ? { backgroundColor: pastelBg } : {}}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-sans font-bold text-base text-ink">{folder.name}</span>
                  <div
                    className={`w-6 h-6 rounded-lg border-2 border-ink flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-ink text-canvas' : 'bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                  {folder.description}
                </p>
              </button>
            );
          })}

          {/* Make Your Own Card */}
          <button
            type="button"
            onClick={() => setIsCustomOpen(true)}
            className="p-5 rounded-2xl border-2 border-dashed border-ink bg-white/60 hover:bg-white text-left flex flex-col items-center justify-center gap-2 h-36 transition-all cursor-pointer focus-ring select-none"
          >
            <div className="w-8 h-8 rounded-full bg-primary-yellow border border-ink flex items-center justify-center text-ink">
              <Plus className="w-4 h-4" />
            </div>
            <span className="font-sans font-bold text-sm text-ink">
              {copy.onboarding.makeYourOwn}
            </span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-ink/10">
          <button
            type="button"
            onClick={() => handleFinish(true)}
            disabled={isSubmitting}
            className="text-xs font-bold text-ink-muted hover:text-ink hover:underline cursor-pointer select-none order-2 sm:order-1"
          >
            {copy.onboarding.skipForNow}
          </button>

          <Button
            variant="primary"
            onClick={() => handleFinish(false)}
            isLoading={isSubmitting}
            className="w-full sm:w-auto order-1 sm:order-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                <span>Creating folders...</span>
              </>
            ) : (
              <span>{copy.onboarding.continueToHome} ✦</span>
            )}
          </Button>
        </div>
      </main>

      {/* Custom Folder Dialog */}
      <Dialog
        isOpen={isCustomOpen}
        onClose={() => setIsCustomOpen(false)}
        title="New custom folder"
        description="Tell Relore what kinds of saves belong in this folder so it fills itself."
        confirmText="Add Folder"
        onConfirm={handleCreateCustom}
      >
        <div className="space-y-4 py-2">
          <Input
            label="Folder Name"
            placeholder="e.g. Gift Ideas"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            error={customError || undefined}
          />
          <Input
            label="Description (helps AI categorize)"
            placeholder="e.g. Things my partner or friends would love for birthdays"
            value={customDesc}
            onChange={(e) => setCustomDesc(e.target.value)}
          />
        </div>
      </Dialog>

      {/* Footer */}
      <footer className="w-full max-w-4xl mx-auto px-6 py-6 text-center text-xs text-ink-muted">
        <span>You can add, edit, or remove folders anytime in settings.</span>
      </footer>
    </div>
  );
}
