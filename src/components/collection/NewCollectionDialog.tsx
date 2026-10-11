import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../api/client';
import { Dialog } from '../ui/Dialog';
import { Input } from '../ui/Input';

interface NewCollectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (collectionName: string) => void;
}

export function NewCollectionDialog({
  isOpen,
  onClose,
  onSuccess,
}: NewCollectionDialogProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: async () => {
      return await api.createCollection({
        name: name.trim(),
        description: description.trim() || undefined,
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      onSuccess?.(data.collection.name);
      handleClose();
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.statusCode === 409) {
        setError('A collection with this name already exists.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create collection. Please try again.');
      }
    },
  });

  const handleClose = () => {
    setName('');
    setDescription('');
    setError(null);
    onClose();
  };

  const handleConfirm = () => {
    if (!name.trim()) {
      setError('Please enter a collection name.');
      return;
    }
    setError(null);
    createMutation.mutate();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Create new collection"
      description="Tell Relore what belongs in this folder so incoming saves can be categorized automatically."
      confirmText="Create Collection"
      isLoading={createMutation.isPending}
      onConfirm={handleConfirm}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleConfirm();
        }}
        className="space-y-4 py-2"
      >
        <Input
          label="Collection Name"
          placeholder="e.g. Pasta Recipes"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          error={error || undefined}
          autoFocus
        />

        <Input
          label="Intent Description (optional)"
          placeholder="e.g. Weeknight dinners and pasta dishes I want to cook"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </Dialog>
  );
}
