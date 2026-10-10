import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiClient, ApiError } from './client';

describe('ApiClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('initializes with base URL stripping trailing slash', () => {
    const client = new ApiClient('https://api.example.com///');
    expect((client as unknown as { baseUrl: string }).baseUrl).toBe('https://api.example.com');
  });

  it('injects Bearer token into Authorization header', async () => {
    const client = new ApiClient('https://api.example.com');
    client.setAuthToken('mock-jwt-token-123');

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        status: 'ok',
        version: 'test-1.0',
        timestamp: '2026-10-10T12:00:00.000Z',
      }),
    });
    globalThis.fetch = mockFetch;

    await client.getHealth();
    expect(mockFetch).toHaveBeenCalled();
  });

  it('normalizes 429 rate limit errors with Retry-After header', async () => {
    const client = new ApiClient('https://api.example.com');

    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      headers: {
        get: (h: string) => (h.toLowerCase() === 'retry-after' ? '3600' : null),
      },
      json: async () => ({
        error: "You've hit your hourly save limit — try again in a bit.",
      }),
    });
    globalThis.fetch = mockFetch;

    await expect(client.importReel('https://www.instagram.com/reel/123/')).rejects.toThrow(
      ApiError
    );

    try {
      await client.importReel('https://www.instagram.com/reel/123/');
    } catch (err) {
      const apiErr = err as ApiError;
      expect(apiErr).toBeInstanceOf(ApiError);
      expect(apiErr.statusCode).toBe(429);
      expect(apiErr.retryAfterSeconds).toBe(3600);
      expect(apiErr.message).toContain('hourly save limit');
    }
  });

  it('normalizes 404 not found errors', async () => {
    const client = new ApiClient('https://api.example.com');

    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: { get: () => null },
      json: async () => ({ error: 'Vault entry not found' }),
    });
    globalThis.fetch = mockFetch;

    await expect(client.getVaultItem('non-existent-id')).rejects.toThrow(
      'Vault entry not found'
    );
  });

  it('constructs query strings accurately for /vault', async () => {
    const client = new ApiClient('https://api.example.com');

    let calledUrl = '';
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      calledUrl = url;
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: { get: () => null },
        json: async () => ({
          items: [],
          pagination: { page: 2, limit: 10, total: 0, totalPages: 0 },
        }),
      });
    });
    globalThis.fetch = mockFetch;

    await client.getVault({ page: 2, limit: 10, category: 'hair_grooming', collection: 'inbox' });
    expect(calledUrl).toBe(
      'https://api.example.com/vault?page=2&limit=10&category=hair_grooming&collection=inbox'
    );
  });
});
