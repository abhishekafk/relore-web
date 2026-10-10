import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReelCard } from '../components/ui/ReelCard';
import { AddLinkDialog } from '../components/reel/AddLinkDialog';
import { NewCollectionDialog } from '../components/collection/NewCollectionDialog';
import { ManageCollectionsLayer } from '../components/collection/ManageCollectionsLayer';
import { ReelDetailLayer } from '../components/reel/ReelDetailLayer';
import type { VaultItem, VaultDetailItem, CollectionItem } from '../api/types';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

const mockItemReady: VaultItem = {
  vault_entry_id: 'vault-1',
  saved_at: '2026-03-01T12:00:00Z',
  source: 'share_sheet',
  reel_id: 'reel-101',
  instagram_media_id: null,
  permalink: 'https://www.instagram.com/reel/C3b4xyZ123/',
  title: 'Artisan Sourdough Loaf Tutorial',
  summary: [
    'Autolyse flour and water for 45 minutes.',
    'Fold dough four times every 30 minutes.',
    'Bake in preheated Dutch oven at 230C.',
  ],
  status: 'ready',
  failure_reason: null,
  category: 'Food',
  thumbnail_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
  media_type: 'video',
  slide_count: null,
  video_metadata: null,
  tags: ['baking', 'sourdough'],
  collections: [
    { id: 'col-1', name: 'Cooking & Recipes' },
    { id: 'col-2', name: 'Weekend Projects' },
  ],
  created_at: '2026-03-01T12:00:00Z',
  processed_at: '2026-03-01T12:05:00Z',
};

const mockItemCarousel: VaultItem = {
  ...mockItemReady,
  vault_entry_id: 'vault-2',
  title: '10 Minimalist Interior Designs',
  media_type: 'carousel',
  slide_count: 5,
};

const mockItemPending: VaultItem = {
  ...mockItemReady,
  vault_entry_id: 'vault-3',
  title: 'Extracting audio & summary',
  status: 'pending',
};

const mockItemFailed: VaultItem = {
  ...mockItemReady,
  vault_entry_id: 'vault-4',
  title: 'Failed Cooking Video',
  status: 'failed',
  failure_reason: 'rate_limited',
};

const mockDetailReady: VaultDetailItem = {
  ...mockItemReady,
  caption: 'Full artisanal bread sourdough guide for home bakers.',
  transcript: 'Hello everyone today we are making rustic sourdough bread from scratch.',
  visual_summary: 'Baker mixing flour and water, folding dough, and scoring a loaf.',
  important_timestamps: [
    { time: '0:15', label: 'Autolyse phase' },
    { time: '0:45', label: 'Stretch and fold technique' },
  ],
  error: null,
};

describe('Phase 4: Reel Cards, Collections & Detail Layers', () => {
  describe('ReelCard Component', () => {
    it('renders ready card with title, summary preview, tags and collections', () => {
      const handleClick = vi.fn();
      render(<ReelCard item={mockItemReady} onClick={handleClick} />);

      expect(screen.getByText('Artisan Sourdough Loaf Tutorial')).toBeTruthy();
      expect(screen.getByText(/Autolyse flour and water/i)).toBeTruthy();
      expect(screen.getByText('#baking')).toBeTruthy();
      expect(screen.getByText('Cooking & Recipes')).toBeTruthy();

      // Click card
      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('renders carousel slide indicator when slide_count is present', () => {
      render(<ReelCard item={mockItemCarousel} />);
      expect(screen.getByText(/carousel · 5 slides/i)).toBeTruthy();
    });

    it('renders pending saving state with loader animation', () => {
      render(<ReelCard item={mockItemPending} />);
      expect(screen.getByText(/Saving…/i)).toBeTruthy();
      expect(screen.getByText(/Analyzing video, extracting audio/i)).toBeTruthy();
    });

    it('renders failed state with retry button for retryable errors', () => {
      const handleRetry = vi.fn();
      render(<ReelCard item={mockItemFailed} onRetry={handleRetry} />);

      expect(screen.getByText(/Save Failed/i)).toBeTruthy();
      const retryBtn = screen.getByRole('button', { name: /retry save/i });
      expect(retryBtn).toBeTruthy();

      fireEvent.click(retryBtn);
      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('AddLinkDialog Component', () => {
    it('does not render content when isOpen is false', () => {
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <AddLinkDialog isOpen={false} onClose={vi.fn()} />
        </QueryClientProvider>
      );
      expect(screen.queryByText(/Add save by link/i)).toBeNull();
    });

    it('validates Instagram link and shows error for non-Instagram URL', () => {
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <AddLinkDialog isOpen={true} onClose={vi.fn()} />
        </QueryClientProvider>
      );

      expect(screen.getByText(/Add save by link/i)).toBeTruthy();
      const input = screen.getByPlaceholderText(/instagram\.com\/reel/i);
      fireEvent.change(input, { target: { value: 'https://youtube.com/watch?v=123' } });

      const saveBtn = screen.getByRole('button', { name: /save to lore/i });
      fireEvent.click(saveBtn);

      expect(screen.getByText(/That doesn't look like an Instagram link/i)).toBeTruthy();
    });
  });

  describe('NewCollectionDialog Component', () => {
    it('shows error if submitted without a name', () => {
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <NewCollectionDialog isOpen={true} onClose={vi.fn()} />
        </QueryClientProvider>
      );

      const createBtn = screen.getByRole('button', { name: /create collection/i });
      fireEvent.click(createBtn);

      expect(screen.getByText(/Please enter a collection name/i)).toBeTruthy();
    });
  });

  describe('ManageCollectionsLayer Component', () => {
    it('renders collection list and reacts to select collection', () => {
      const queryClient = createTestQueryClient();
      const mockCollections: CollectionItem[] = [
        {
          id: 'col-1',
          name: 'Cooking & Recipes',
          reel_count: 12,
          type: 'system',
          system_category: 'food_recipes',
          is_smart: false,
          created_at: '2026-03-01T12:00:00Z',
        },
        {
          id: 'col-2',
          name: 'Home Gym',
          reel_count: 4,
          type: 'custom',
          system_category: null,
          is_smart: false,
          created_at: '2026-03-01T12:00:00Z',
        },
      ];

      queryClient.setQueryData(['collections'], { collections: mockCollections });

      const handleSelect = vi.fn();
      const handleOpenCreateNew = vi.fn();

      render(
        <QueryClientProvider client={queryClient}>
          <ManageCollectionsLayer
            isOpen={true}
            onClose={vi.fn()}
            onSelectCollection={handleSelect}
            onOpenCreateNew={handleOpenCreateNew}
          />
        </QueryClientProvider>
      );

      expect(screen.getByText('All Collections')).toBeTruthy();
      expect(screen.getByText('Cooking & Recipes')).toBeTruthy();
      expect(screen.getByText('Home Gym')).toBeTruthy();

      // Click a collection
      fireEvent.click(screen.getByText('Home Gym'));
      expect(handleSelect).toHaveBeenCalledWith('col-2');

      // Click New button
      fireEvent.click(screen.getByRole('button', { name: /new/i }));
      expect(handleOpenCreateNew).toHaveBeenCalledTimes(1);
    });
  });

  describe('ReelDetailLayer Component', () => {
    it('renders reel detail layer with title, summary, and action buttons', () => {
      const queryClient = createTestQueryClient();
      queryClient.setQueryData(['vaultDetail', 'vault-1'], { entry: mockDetailReady });
      queryClient.setQueryData(['collections'], { collections: [] });

      const handleClose = vi.fn();
      render(
        <QueryClientProvider client={queryClient}>
          <ReelDetailLayer vaultId="vault-1" onClose={handleClose} />
        </QueryClientProvider>
      );

      expect(screen.getByText('Save Detail')).toBeTruthy();
      expect(screen.getByText('Artisan Sourdough Loaf Tutorial')).toBeTruthy();
      expect(screen.getByText(/Autolyse flour and water/i)).toBeTruthy();
      expect(screen.getByText(/Open on Instagram/i)).toBeTruthy();

      // Close button
      const closeBtn = screen.getByRole('button', { name: /close detail panel/i });
      fireEvent.click(closeBtn);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });
});
