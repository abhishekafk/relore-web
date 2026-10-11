import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link2 } from 'lucide-react';
import { api, ApiError } from '../../api/client';
import { validateInstagramUrl } from '../../utils/urlValidator';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';
import { copy } from '../../copy/en';

interface AddLinkDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
  initialUrl?: string;
}

export function AddLinkDialog({ isOpen, onClose, onSuccess, initialUrl = '' }: AddLinkDialogProps) {
  const queryClient = useQueryClient();
  const [url, setUrl] = useState(initialUrl);
  const [prevInitialUrl, setPrevInitialUrl] = useState(initialUrl);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (initialUrl !== prevInitialUrl) {
    setPrevInitialUrl(initialUrl);
    setUrl(initialUrl);
  }

  const importMutation = useMutation({
    mutationFn: async (targetUrl: string) => {
      return await api.importReel(targetUrl);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['vault'] });
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      const msg = data.already_saved
        ? copy.actions.duplicateToast
        : copy.actions.savingToast;
      onSuccess?.(msg);
      window.dispatchEvent(new CustomEvent('relore-reel-saved'));
      handleClose();
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 429) {
        setValidationError(copy.failures.rate_limited);
      } else if (err instanceof Error) {
        setValidationError(err.message);
      } else {
        setValidationError(copy.failures.transient);
      }
    },
  });

  const handleClose = () => {
    setUrl('');
    setValidationError(null);
    onClose();
  };

  const handleSubmit = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setValidationError('Please paste an Instagram link.');
      return;
    }

    const validation = validateInstagramUrl(trimmed);
    if (!validation.valid) {
      setValidationError(validation.error || copy.failures.invalid_url);
      return;
    }

    setValidationError(null);
    importMutation.mutate(validation.canonicalUrl || trimmed);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Add save by link"
      description="Paste any public Instagram reel or post to transcribe and organize into your lore."
      confirmText="Save to Lore"
      isLoading={importMutation.isPending}
      onConfirm={handleSubmit}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="space-y-4 py-2"
      >
        <Input
          type="url"
          label="Instagram Link"
          placeholder="https://www.instagram.com/reel/..."
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (validationError) setValidationError(null);
          }}
          leftIcon={<Link2 className="w-4 h-4 text-ink-muted" />}
          error={validationError || undefined}
          autoFocus
        />

        <p className="text-xs text-ink-muted leading-relaxed">
          Tip: You can also DM reels directly to <strong className="text-ink">@relore.ai</strong> on Instagram to save them instantly.
        </p>
      </form>
    </Dialog>
  );
}
