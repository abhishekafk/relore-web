import { getAccessToken, supabase } from './supabase';
import {
  HealthResponseSchema,
  GenerateLinkingCodeResponseSchema,
  RedeemLinkingCodeResponseSchema,
  GenericSuccessResponseSchema,
  VaultListResponseSchema,
  VaultDetailResponseSchema,
  ReelImportResponseSchema,
  CollectionListResponseSchema,
  CollectionDetailResponseSchema,
  CollectionSuggestionsResponseSchema,
  SearchResponseSchema,
  ChatResponseSchema,
  RoutineResponseSchema,
  ConfirmActionsResponseSchema,
  LinkedAccountsResponseSchema,
  type HealthResponse,
  type GenerateLinkingCodeResponse,
  type RedeemLinkingCodeResponse,
  type GenericSuccessResponse,
  type LinkedAccountsResponse,
  type VaultListResponse,
  type VaultDetailResponse,
  type ReelImportResponse,
  type CollectionListResponse,
  type CollectionDetailResponse,
  type CollectionSuggestionsResponse,
  type SearchResponse,
  type ChatResponse,
  type RoutineResponse,
  type ConfirmActionsResponse,
} from './types';

export class ApiError extends Error {
  public statusCode: number;
  public code?: string;
  public retryAfterSeconds?: number;

  constructor(message: string, statusCode: number, code?: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuth?: boolean;
}

export class ApiClient {
  private baseUrl: string;
  private customToken: string | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl =
      baseUrl ||
      import.meta.env.VITE_API_URL ||
      'https://content-pipeline-production-c701.up.railway.app';
    // Remove trailing slash if present
    this.baseUrl = this.baseUrl.replace(/\/+$/, '');
  }

  /**
   * Set an explicit auth token for testing or manual overrides
   */
  public setAuthToken(token: string | null) {
    this.customToken = token;
  }

  private async getAuthToken(): Promise<string | null> {
    if (this.customToken) return this.customToken;
    return getAccessToken();
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {},
    isRetry = false
  ): Promise<T> {
    const { timeoutMs = 15000, skipAuth = false, headers = {}, ...customInit } = options;
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(headers as Record<string, string>),
    };

    if (!skipAuth) {
      const token = await this.getAuthToken();
      if (token) {
        reqHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        ...customInit,
        headers: reqHeaders,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle 401 Unauthorized with token refresh retry
      if (response.status === 401 && !isRetry && !skipAuth && !this.customToken) {
        const { data } = await supabase.auth.refreshSession();
        if (data.session) {
          return this.request<T>(endpoint, options, true);
        }
      }

      // Handle 429 Rate Limit
      if (response.status === 429) {
        const retryAfterHeader = response.headers.get('Retry-After');
        const retrySeconds = retryAfterHeader ? parseInt(retryAfterHeader, 10) : 3600;
        let errorMessage = "You've hit the hourly limit. Please try again shortly.";
        try {
          const errJson = await response.json();
          if (errJson?.error) errorMessage = errJson.error;
        } catch {
          // ignore parsing error
        }
        throw new ApiError(errorMessage, 429, 'RATE_LIMITED', retrySeconds);
      }

      // Handle non-2xx errors
      if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}`;
        let errorCode: string | undefined;
        try {
          const errJson = await response.json();
          if (errJson?.error) errorMessage = errJson.error;
          if (errJson?.code) errorCode = errJson.code;
        } catch {
          // ignore
        }
        throw new ApiError(errorMessage, response.status, errorCode);
      }

      // Empty responses (204)
      if (response.status === 204) {
        return {} as T;
      }

      return (await response.json()) as T;
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (err instanceof ApiError) {
        throw err;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ApiError('Request timed out. Please check your network.', 408, 'TIMEOUT');
      }
      const message = err instanceof Error ? err.message : 'Network error occurred. Please try again.';
      throw new ApiError(message, 500, 'NETWORK_ERROR');
    }
  }

  // ==========================================================================
  // Endpoints
  // ==========================================================================

  // 1. Health
  async getHealth(): Promise<HealthResponse> {
    const data = await this.request('/health', { skipAuth: true });
    return HealthResponseSchema.parse(data);
  }

  // 2. Account & Linking
  async getLinkedAccounts(): Promise<LinkedAccountsResponse> {
    const data = await this.request('/account/linked-instagram-accounts');
    return LinkedAccountsResponseSchema.parse(data);
  }

  async generateLinkingCode(): Promise<GenerateLinkingCodeResponse> {
    const data = await this.request('/account/generate-linking-code', { method: 'POST' });
    return GenerateLinkingCodeResponseSchema.parse(data);
  }

  async redeemLinkingCode(code: string): Promise<RedeemLinkingCodeResponse> {
    const data = await this.request('/account/redeem-linking-code', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    return RedeemLinkingCodeResponseSchema.parse(data);
  }

  async unlinkAccount(id: string): Promise<GenericSuccessResponse> {
    const data = await this.request(`/account/linked-instagram-accounts/${id}`, {
      method: 'DELETE',
    });
    return GenericSuccessResponseSchema.parse(data);
  }

  async deleteAccount(): Promise<GenericSuccessResponse> {
    const data = await this.request('/account', { method: 'DELETE' });
    return GenericSuccessResponseSchema.parse(data);
  }

  // 3. Vault Items
  async getVault(params?: {
    page?: number;
    limit?: number;
    category?: string;
    tag?: string;
    collection?: string;
  }): Promise<VaultListResponse> {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.category) query.set('category', params.category);
    if (params?.tag) query.set('tag', params.tag);
    if (params?.collection) query.set('collection', params.collection);

    const endpoint = `/vault${query.toString() ? `?${query.toString()}` : ''}`;
    const data = await this.request(endpoint);
    return VaultListResponseSchema.parse(data);
  }

  async getVaultItem(id: string): Promise<VaultDetailResponse> {
    const data = await this.request(`/vault/${id}`);
    return VaultDetailResponseSchema.parse(data);
  }

  async deleteVaultItem(id: string): Promise<GenericSuccessResponse> {
    const data = await this.request(`/vault/${id}`, { method: 'DELETE' });
    return GenericSuccessResponseSchema.parse(data);
  }

  // 4. Reel Ingestion & Import
  async importReel(url: string): Promise<ReelImportResponse> {
    const data = await this.request('/reels/import', {
      method: 'POST',
      body: JSON.stringify({ url }),
      timeoutMs: 30000,
    });
    return ReelImportResponseSchema.parse(data);
  }

  // 5. Collections
  async getCollections(): Promise<CollectionListResponse> {
    const data = await this.request('/collections');
    return CollectionListResponseSchema.parse(data);
  }

  async getCollection(id: string): Promise<CollectionDetailResponse> {
    const data = await this.request(`/collections/${id}`);
    return CollectionDetailResponseSchema.parse(data);
  }

  async createCollection(payload: {
    name: string;
    description?: string;
    color?: string;
  }): Promise<CollectionDetailResponse> {
    const data = await this.request('/collections', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return CollectionDetailResponseSchema.parse(data);
  }

  async updateCollection(
    id: string,
    payload: { name?: string; description?: string; color?: string }
  ): Promise<CollectionDetailResponse> {
    const data = await this.request(`/collections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return CollectionDetailResponseSchema.parse(data);
  }

  async deleteCollection(id: string): Promise<GenericSuccessResponse> {
    const data = await this.request(`/collections/${id}`, { method: 'DELETE' });
    return GenericSuccessResponseSchema.parse(data);
  }

  async addReelToCollection(
    collectionId: string,
    reelId: string
  ): Promise<GenericSuccessResponse> {
    const data = await this.request(`/collections/${collectionId}/items`, {
      method: 'POST',
      body: JSON.stringify({ vault_entry_id: reelId, reel_id: reelId }),
    });
    return GenericSuccessResponseSchema.parse(data);
  }

  async removeReelFromCollection(
    collectionId: string,
    reelId: string
  ): Promise<GenericSuccessResponse> {
    const data = await this.request(`/collections/${collectionId}/items/${reelId}`, {
      method: 'DELETE',
    });
    return GenericSuccessResponseSchema.parse(data);
  }

  async getCollectionSuggestions(): Promise<CollectionSuggestionsResponse> {
    const data = await this.request('/collections/suggestions');
    return CollectionSuggestionsResponseSchema.parse(data);
  }

  // 6. Search, Chat, Routine
  async search(query: string, limit?: number, category?: string): Promise<SearchResponse> {
    const data = await this.request('/search', {
      method: 'POST',
      body: JSON.stringify({ query, limit, category }),
    });
    return SearchResponseSchema.parse(data);
  }

  async chat(
    message: string,
    history?: Array<{ role: 'user' | 'assistant'; content: string }>,
    collectionId?: string
  ): Promise<ChatResponse> {
    const data = await this.request('/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        history,
        collection_id: collectionId,
      }),
      timeoutMs: 30000,
    });
    return ChatResponseSchema.parse(data);
  }

  async confirmChatActions(
    actions: Array<{
      type: 'add_to_collection' | 'remove_from_collection';
      vault_entry_id: string;
      collection_id: string;
    }>
  ): Promise<ConfirmActionsResponse> {
    const data = await this.request('/chat/actions/confirm', {
      method: 'POST',
      body: JSON.stringify({ actions }),
    });
    return ConfirmActionsResponseSchema.parse(data);
  }

  async routine(request: string, areas?: string[]): Promise<RoutineResponse> {
    const data = await this.request('/routine', {
      method: 'POST',
      body: JSON.stringify({ request, areas }),
      timeoutMs: 35000,
    });
    return RoutineResponseSchema.parse(data);
  }
}

export const api = new ApiClient();
