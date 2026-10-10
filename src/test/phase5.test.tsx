import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RoutineCard } from '../components/ui/RoutineCard';
import { SearchResultsView } from '../components/search/SearchResultsView';
import { AskLayer } from '../components/ask/AskLayer';
import { api, ApiError } from '../api/client';
import type { RoutineResponse, VaultItem, ChatResponse } from '../api/types';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

const mockVaultItem: VaultItem = {
  vault_entry_id: 've-101',
  saved_at: '2026-03-01T12:00:00Z',
  source: 'share_sheet',
  reel_id: 'reel-101',
  instagram_media_id: null,
  permalink: 'https://www.instagram.com/reel/C3b4xyZ123/',
  title: 'Korean Flow Perm Transformation',
  summary: ['Adds volume to straight limp hair', 'Maintained with sea salt spray'],
  status: 'ready',
  failure_reason: null,
  category: "Men's Hair",
  thumbnail_url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600',
  media_type: 'video',
  slide_count: null,
  video_metadata: null,
  tags: ['hair', 'perm', 'volume'],
  collections: [{ id: 'col-hair', name: "Men's Hair" }],
  created_at: '2026-03-01T12:00:00Z',
  processed_at: '2026-03-01T12:05:00Z',
};

const mockRoutineData: RoutineResponse = {
  title: 'Morning Hair & Scalp Protocol',
  summary: 'A 2-step morning routine derived from your hair transformation saves.',
  sections: [
    {
      label: 'Morning Protocol',
      time_of_day: 'morning',
      items: [
        {
          text: 'Apply sea salt texture spray to damp roots [1]',
          source_numbers: [1],
          from_saves: true,
          sources: [
            {
              reel_id: 'reel-101',
              title: 'Korean Flow Perm Transformation',
              thumbnail_url: null,
              permalink: 'https://www.instagram.com/reel/C3b4xyZ123/',
            },
          ],
        },
        {
          text: 'Blow dry on medium heat with diffuser attachment',
          source_numbers: [],
          from_saves: false,
        },
      ],
    },
  ],
  gaps: ['Diffuser attachment was suggested by Relore as no specific styling tool was found in your saves.'],
  disclaimer: 'Generated based on your personal lore. Always test styling products on small areas.',
};

describe('Phase 5 - RoutineCard Component', () => {
  it('renders routine title, sections, items, and disclaimer', () => {
    render(<RoutineCard routine={mockRoutineData} />);

    expect(screen.getByText('Morning Hair & Scalp Protocol')).toBeTruthy();
    expect(screen.getByText('Morning Protocol')).toBeTruthy();
    expect(screen.getByText(/Apply sea salt texture spray/i)).toBeTruthy();
    expect(screen.getByText('From your saves')).toBeTruthy();
    expect(screen.getByText(/Generated based on your personal lore/i)).toBeTruthy();
  });

  it('toggles session checkbox when an item row is clicked', () => {
    render(<RoutineCard routine={mockRoutineData} />);

    const itemText = screen.getByText(/Apply sea salt texture spray/i);
    expect(itemText.className.includes('line-through')).toBe(false);

    // Click checkbox
    const checkbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(checkbox);
    expect(itemText.className.includes('line-through')).toBe(true);

    // Click again to uncheck
    fireEvent.click(checkbox);
    expect(itemText.className.includes('line-through')).toBe(false);
  });

  it('renders handwritten gaps note in caveat font', () => {
    render(<RoutineCard routine={mockRoutineData} />);

    const gapsNote = screen.getByText(/Diffuser attachment was suggested by Relore/i);
    expect(gapsNote).toBeTruthy();
    expect(gapsNote.parentElement?.className.includes('font-caveat')).toBe(true);
  });

  it('triggers onSelectSource when source citation chip is clicked', () => {
    const handleSource = vi.fn();
    render(<RoutineCard routine={mockRoutineData} onSelectSource={handleSource} />);

    const sourceBtn = screen.getByRole('button', { name: /Korean Flow Perm/i });
    fireEvent.click(sourceBtn);
    expect(handleSource).toHaveBeenCalledWith(
      expect.objectContaining({ reel_id: 'reel-101' })
    );
  });
});

describe('Phase 5 - SearchResultsView Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders search matches and best match badge', async () => {
    vi.spyOn(api, 'search').mockResolvedValueOnce({
      query: 'perm',
      count: 1,
      results: [mockVaultItem],
    });

    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <SearchResultsView
          queryText="perm"
          onClearSearch={vi.fn()}
          onOpenSaveDetail={vi.fn()}
          onOpenAskWithQuery={vi.fn()}
          onOpenAddLink={vi.fn()}
        />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/1 match for/i)).toBeTruthy();
    });

    expect(screen.getByText(/Best match/i)).toBeTruthy();
    expect(screen.getByText('Korean Flow Perm Transformation')).toBeTruthy();
  });

  it('handles "Ask about these ✦" shortcut click', async () => {
    vi.spyOn(api, 'search').mockResolvedValueOnce({
      query: 'perm',
      count: 1,
      results: [mockVaultItem],
    });

    const handleAsk = vi.fn();
    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <SearchResultsView
          queryText="perm"
          onClearSearch={vi.fn()}
          onOpenSaveDetail={vi.fn()}
          onOpenAskWithQuery={handleAsk}
          onOpenAddLink={vi.fn()}
        />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ask about these/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Ask about these/i }));
    expect(handleAsk).toHaveBeenCalledWith('perm');
  });

  it('handles rate limit 429 error gracefully', async () => {
    vi.spyOn(api, 'search').mockRejectedValueOnce(
      new ApiError('Hourly search limit reached', 429, 'RATE_LIMITED', 3600)
    );

    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <SearchResultsView
          queryText="rate-limit"
          onClearSearch={vi.fn()}
          onOpenSaveDetail={vi.fn()}
          onOpenAskWithQuery={vi.fn()}
          onOpenAddLink={vi.fn()}
        />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/You've hit your hourly save limit/i)).toBeTruthy();
    });
  });
});

describe('Phase 5 - AskLayer Component & Safe Text Rendering', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders slide-over layer when isOpen is true', () => {
    const handleClose = vi.fn();
    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <AskLayer
          isOpen={true}
          onClose={handleClose}
          onOpenSaveDetail={vi.fn()}
        />
      </QueryClientProvider>
    );

    expect(screen.getByText(/Ask your lore/i)).toBeTruthy();
    expect(screen.getByPlaceholderText(/Ask about any saved reel or topic/i)).toBeTruthy();
  });

  it('toggles Routine Mode and updates composer placeholder and button', () => {
    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <AskLayer
          isOpen={true}
          onClose={vi.fn()}
          onOpenSaveDetail={vi.fn()}
        />
      </QueryClientProvider>
    );

    const routineToggle = screen.getByRole('button', { name: /Routine mode/i });
    fireEvent.click(routineToggle);

    expect(
      screen.getByPlaceholderText(/Describe the routine you want to build/i)
    ).toBeTruthy();
  });

  it('renders citation chips and proposed actions without dangerouslySetInnerHTML', async () => {
    const mockChatResponse: ChatResponse = {
      answer: 'According to your saved reels [1], here is your flow guide.',
      sources: [
        {
          reel_id: 'reel-101',
          vault_id: 've-101',
          title: 'Korean Flow Perm Transformation',
          thumbnail_url: null,
          permalink: 'https://www.instagram.com/reel/C3b4xyZ123/',
        },
      ],
      proposed_actions: [
        {
          type: 'add_to_collection',
          vault_entry_id: 've-101',
          collection_id: 'col-hair',
          reel_title: 'Korean Flow Perm Transformation',
          collection_name: "Men's Hair",
        },
      ],
    };

    vi.spyOn(api, 'chat').mockResolvedValueOnce(mockChatResponse);
    vi.spyOn(api, 'confirmChatActions').mockResolvedValueOnce({
      success: true,
      applied_count: 1,
      summary: 'Added 1 reel to collection',
    });

    const handleSuccessAction = vi.fn();
    const handleOpenDetail = vi.fn();
    const client = createTestQueryClient();

    render(
      <QueryClientProvider client={client}>
        <AskLayer
          isOpen={true}
          onClose={vi.fn()}
          onOpenSaveDetail={handleOpenDetail}
          onSuccessAction={handleSuccessAction}
        />
      </QueryClientProvider>
    );

    const textarea = screen.getByPlaceholderText(/Ask about any saved reel or topic/i);
    fireEvent.change(textarea, { target: { value: 'How do I care for perm?' } });

    const sendBtn = screen.getByRole('button', { name: /Send message/i });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/According to your saved reels/i)).toBeTruthy();
    });

    // Verify citation chip [1]
    const chipBtn = screen.getByRole('button', { name: /Citation \[1\]/i });
    expect(chipBtn).toBeTruthy();
    fireEvent.click(chipBtn);
    expect(handleOpenDetail).toHaveBeenCalledWith('ve-101');

    // Verify proposed action confirmation card
    expect(screen.getByText('Suggested Organization')).toBeTruthy();
    expect(screen.getAllByText(/Korean Flow Perm Transformation/i).length).toBeGreaterThanOrEqual(1);

    const confirmBtn = screen.getByRole('button', { name: /Confirm & Apply/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(api.confirmChatActions).toHaveBeenCalledWith([
        expect.objectContaining({
          type: 'add_to_collection',
          vault_entry_id: 've-101',
        }),
      ]);
      expect(handleSuccessAction).toHaveBeenCalledWith(
        expect.stringContaining('Added 1 reel to collection')
      );
    });
  });

  it('anti-XSS verification: raw HTML and script tags render as inert text', async () => {
    const maliciousPayload: ChatResponse = {
      answer: '<script>alert("xss")</script><img src="x" onerror="alert(1)"/><b>Safe styling</b>',
      sources: [],
    };

    vi.spyOn(api, 'chat').mockResolvedValueOnce(maliciousPayload);

    const client = createTestQueryClient();
    render(
      <QueryClientProvider client={client}>
        <AskLayer
          isOpen={true}
          onClose={vi.fn()}
          onOpenSaveDetail={vi.fn()}
        />
      </QueryClientProvider>
    );

    const textarea = screen.getByPlaceholderText(/Ask about any saved reel or topic/i);
    fireEvent.change(textarea, { target: { value: 'test security' } });
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));

    await waitFor(() => {
      // The literal script tag must appear as text in the DOM, NOT as a script element
      expect(screen.getByText(/<script>alert\("xss"\)<\/script>/i)).toBeTruthy();
    });

    // Verify that NO actual script element was created
    const scriptElements = document.querySelectorAll('script');
    const hasInjectedScript = Array.from(scriptElements).some((s) =>
      s.textContent?.includes('alert("xss")')
    );
    expect(hasInjectedScript).toBe(false);
  });
});
