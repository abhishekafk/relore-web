import { http, HttpResponse } from 'msw';
import {
  mockCollections,
  mockVaultItems,
  mockSuggestions,
  mockChatCitations,
} from './fixtures';

export const handlers = [
  // Health
  http.get('*/health', () => {
    return HttpResponse.json({
      status: 'ok',
      version: 'mock-phase2',
      timestamp: new Date().toISOString(),
    });
  }),

  // Account Linking
  http.get('*/account/linked-instagram-accounts', () => {
    const isUnlinked = typeof window !== 'undefined' && sessionStorage.getItem('relore_mock_unlinked') === 'true';
    if (isUnlinked) {
      return HttpResponse.json({ accounts: [] });
    }
    return HttpResponse.json({
      accounts: [
        {
          id: 'acc-mock-1',
          instagram_username: 'abhi_reels',
          linked_at: '2026-10-01T12:00:00.000Z',
        },
      ],
    });
  }),

  http.post('*/account/generate-linking-code', () => {
    return HttpResponse.json(
      {
        code: 'RL-7K2M9X',
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      },
      { status: 201 }
    );
  }),

  http.post('*/account/redeem-linking-code', async ({ request }) => {
    const body = (await request.json()) as { code?: string };
    if (body?.code === 'EXPIRED') {
      return HttpResponse.json({ error: 'This code has expired. Ask for a new one.' }, { status: 400 });
    }
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('relore_mock_unlinked');
      sessionStorage.setItem('relore_mock_linked', 'true');
    }
    return HttpResponse.json({
      success: true,
      message: 'Account successfully linked to @abhi_reels',
      swept_reels_count: 2,
    });
  }),

  http.delete('*/account/linked-instagram-accounts/:id', () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('relore_mock_unlinked', 'true');
    }
    return HttpResponse.json({
      success: true,
      message: 'Account unlinked',
    });
  }),

  http.delete('*/account', () => {
    if (typeof window !== 'undefined') {
      sessionStorage.clear();
      localStorage.removeItem('relore_mock_user');
    }
    return HttpResponse.json({
      success: true,
      message: 'Account and associated personal lore successfully deleted',
    });
  }),

  // Vault Items
  http.get('*/vault', ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const collection = url.searchParams.get('collection');
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '20', 10);

    if (
      url.searchParams.get('empty') === 'true' ||
      (typeof window !== 'undefined' && sessionStorage.getItem('relore_mock_empty_vault') === 'true')
    ) {
      return HttpResponse.json({
        items: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 1,
        },
      });
    }

    let filtered = [...mockVaultItems];
    if (category) {
      filtered = filtered.filter((item) => item.category === category);
    }
    if (collection) {
      if (collection === 'inbox') {
        filtered = filtered.filter((item) => item.collections.length === 0);
      } else {
        filtered = filtered.filter((item) =>
          item.collections.some((c) => c.id === collection || c.name.toLowerCase() === collection.toLowerCase())
        );
      }
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      items: paginated,
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit) || 1,
      },
    });
  }),

  http.get('*/vault/:id', ({ params }) => {
    const { id } = params;
    const item = mockVaultItems.find((i) => i.vault_entry_id === id || i.reel_id === id);
    if (!item) {
      return HttpResponse.json({ error: 'Vault entry not found' }, { status: 404 });
    }
    return HttpResponse.json({ entry: item });
  }),

  http.delete('*/vault/:id', () => {
    return HttpResponse.json({
      success: true,
      message: 'Removed from vault',
    });
  }),

  // Reel Import
  http.post('*/reels/import', async ({ request }) => {
    const body = (await request.json()) as { url?: string };
    const url = body?.url || '';

    if (url.includes('rate-limit')) {
      return HttpResponse.json(
        { error: "You've hit your hourly save limit — try again in a bit." },
        { status: 429, headers: { 'Retry-After': '3600' } }
      );
    }

    if (url.includes('already-saved')) {
      return HttpResponse.json({
        reel_id: 'reel-001',
        status: 'ready',
        already_saved: true,
        message: 'Already in your lore ✦',
      });
    }

    return HttpResponse.json(
      {
        reel_id: 'reel-new-99',
        status: 'pending',
        already_saved: false,
        message: 'Saving to your lore...',
      },
      { status: 202 }
    );
  }),

  // Collections
  http.get('*/collections', () => {
    return HttpResponse.json({
      collections: mockCollections,
    });
  }),

  http.get('*/collections/suggestions', () => {
    return HttpResponse.json({
      suggestions: mockSuggestions,
    });
  }),

  http.get('*/collections/:id', ({ params }) => {
    const { id } = params;
    const col = mockCollections.find((c) => c.id === id);
    if (!col) {
      return HttpResponse.json({ error: 'Collection not found' }, { status: 404 });
    }
    return HttpResponse.json({ collection: col });
  }),

  http.post('*/collections', async ({ request }) => {
    const body = (await request.json()) as { name: string; description?: string; color?: string };
    const newCol = {
      id: `custom-${Date.now()}`,
      name: body.name,
      type: 'custom' as const,
      system_category: null,
      description: body.description || null,
      color: body.color || null,
      is_smart: false,
      filter_rule: null,
      reel_count: 0,
      created_at: new Date().toISOString(),
    };
    return HttpResponse.json({ collection: newCol }, { status: 201 });
  }),

  http.put('*/collections/:id', async ({ params, request }) => {
    const { id } = params;
    const col = mockCollections.find((c) => c.id === id);
    if (!col) {
      return HttpResponse.json({ error: 'Collection not found' }, { status: 404 });
    }
    const body = (await request.json()) as Partial<typeof col>;
    return HttpResponse.json({
      collection: { ...col, ...body },
    });
  }),

  http.delete('*/collections/:id', () => {
    return HttpResponse.json({
      success: true,
      message: 'Collection deleted',
    });
  }),

  http.post('*/collections/:id/reels', () => {
    return HttpResponse.json({
      success: true,
      message: 'Added to collection',
    });
  }),

  http.delete('*/collections/:id/reels/:reelId', () => {
    return HttpResponse.json({
      success: true,
      message: 'Removed from collection',
    });
  }),

  // Search (Supports both POST /search and GET /search)
  http.post('*/search', async ({ request }) => {
    const body = (await request.json()) as { query?: string; category?: string; limit?: number };
    const query = (body?.query || '').toLowerCase().trim();

    if (query.includes('rate-limit')) {
      return HttpResponse.json(
        { error: 'Search rate limit exceeded. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const matches = mockVaultItems.filter((item) => {
      const matchText =
        item.title?.toLowerCase().includes(query) ||
        item.summary.some((s) => s.toLowerCase().includes(query)) ||
        item.tags.some((t) => t.toLowerCase().includes(query));
      if (!matchText && query.length > 0) return false;
      if (body?.category && item.category !== body.category) return false;
      return true;
    });

    const limit = body?.limit || 20;
    const results = matches.slice(0, limit);

    return HttpResponse.json({
      query: body?.query || '',
      count: results.length,
      results,
    });
  }),

  http.get('*/search', ({ request }) => {
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') || '').toLowerCase();

    if (query.includes('rate-limit')) {
      return HttpResponse.json(
        { error: 'Search rate limit exceeded. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const matches = mockVaultItems.filter(
      (item) =>
        item.title?.toLowerCase().includes(query) ||
        item.summary.some((s) => s.toLowerCase().includes(query)) ||
        item.tags.some((t) => t.toLowerCase().includes(query))
    );

    return HttpResponse.json({
      query,
      count: matches.length,
      results: matches,
    });
  }),

  // Chat
  http.post('*/chat', async ({ request }) => {
    const body = (await request.json()) as {
      message?: string;
      collection_id?: string;
      history?: Array<{ role: string; content: string }>;
    };
    const message = body?.message || '';

    if (message.toLowerCase().includes('rate-limit')) {
      return HttpResponse.json(
        { error: 'AI question rate limit reached. Please wait a minute.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    // Proposed actions trigger
    if (
      message.toLowerCase().includes('organize') ||
      message.toLowerCase().includes('action') ||
      message.toLowerCase().includes('sort')
    ) {
      return HttpResponse.json({
        answer:
          'I reviewed your saves and found 1 reel that belongs in your Hair collection [1]. Would you like me to organize it for you?',
        sources: mockChatCitations,
        proposed_actions: [
          {
            type: 'add_to_collection',
            vault_entry_id: 've-001',
            collection_id: 'sys-mens-hair',
            reel_title: 'Loose Perm Hair Transformation for Flat and Straight Hair',
            collection_name: "Men's Hair",
          },
        ],
        suggested_followups: ['Yes, organize my reels', 'What other hairstyles do I have?'],
      });
    }

    if (message.toLowerCase().includes('perm') || message.toLowerCase().includes('hair')) {
      return HttpResponse.json({
        answer:
          'Based on your saved reels [1], a loose perm Korean flow style adds volume to straight flat hair using wide rods. You can maintain it with a sea salt spray and regular moisturizing leave-in conditioner.',
        sources: mockChatCitations,
        suggested_followups: [
          'What styling products were recommended?',
          'How often should I wash permed hair?',
        ],
      });
    }

    return HttpResponse.json({
      answer: `Here is what I found in your personal lore regarding "${message}" [1]. You have multiple saved ideas that can be combined into a personal routine.`,
      sources: mockChatCitations,
      suggested_followups: ['Create a routine from these saves', 'Show related tags'],
    });
  }),

  // Confirm Chat Actions
  http.post('*/chat/actions/confirm', async ({ request }) => {
    const body = (await request.json()) as {
      actions?: Array<{ type: string; vault_entry_id: string; collection_id: string }>;
    };
    const count = body?.actions?.length || 0;
    return HttpResponse.json({
      success: true,
      applied_count: count,
      summary: `Successfully applied ${count} collection changes to your lore ✦`,
    });
  }),

  // Routine
  http.post('*/routine', async ({ request }) => {
    const body = (await request.json()) as { request?: string; goal?: string; areas?: string[] };
    const promptText = body?.request || body?.goal || 'Skincare Routine';

    if (promptText.toLowerCase().includes('rate-limit')) {
      return HttpResponse.json(
        { error: 'Routine generator limit reached. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    return HttpResponse.json({
      title: `Daily Protocol: ${promptText}`,
      summary: 'A structured, personalized routine synthesized directly from your saved lore.',
      sections: [
        {
          label: 'Morning Protocol',
          time_of_day: 'morning',
          items: [
            {
              text: 'Wash with lukewarm water using a ceramide-based cleanser without stripping natural oils [1].',
              source_numbers: [1],
              from_saves: true,
              sources: [
                {
                  reel_id: 'reel-001',
                  title: 'Loose Perm Hair Transformation for Flat and Straight Hair',
                  thumbnail_url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80',
                  permalink: 'https://www.instagram.com/reel/A8xYz67kLmM/',
                },
              ],
            },
            {
              text: 'Pat 3-4 drops of hyaluronic hydrating serum gently into skin while still damp.',
              source_numbers: [],
              from_saves: true,
            },
          ],
        },
        {
          label: 'Evening Protocol',
          time_of_day: 'evening',
          items: [
            {
              text: 'Lock in hydration with an occlusive moisture cream, then apply broad-spectrum sunscreen.',
              source_numbers: [],
              from_saves: false,
            },
          ],
        },
      ],
      gaps: [
        'Relore filled in the evening moisturizer step as no direct sunscreen reel was found in your saves.',
      ],
      disclaimer:
        'Generated based on your personal lore. Always consult certified dermatologists or healthcare professionals for personalized skin treatments.',
    });
  }),
];
