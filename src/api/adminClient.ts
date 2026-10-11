const ADMIN_TOKEN_KEY = 'relore_admin_token';
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://content-pipeline-production-c701.up.railway.app';

export interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
  last_active_at: string | null;
  ai_paused: boolean;
  instagram_accounts: Array<{
    id: string;
    instagram_username: string;
    instagram_sender_id: string;
    linked_at: string;
  }>;
  reels_count: number;
  gemini_spend_inr?: number;
  gemini_spend_usd?: number;
  recent_reels?: Array<{
    id: string;
    title: string | null;
    status: string;
    permalink: string;
    thumbnail_url: string | null;
    category: string | null;
    created_at: string;
  }>;
}

export interface AdminMetrics {
  total_users: number;
  total_instagrams: number;
  total_reels: number;
  paused_users: number;
  total_gemini_spend_inr?: number;
  total_gemini_spend_usd?: number;
}

export interface AdminOverviewResponse {
  metrics: AdminMetrics;
  users: AdminUser[];
}

export interface AdminUserReel {
  vault_entry_id: string;
  saved_at: string;
  source: string;
  reel_id: string;
  instagram_media_id: string | null;
  permalink: string;
  status: string;
  title: string | null;
  category: string | null;
  tags: string[];
  thumbnail_url: string | null;
  created_at: string;
  failure_reason: string | null;
}

class AdminApiClient {
  getToken(): string | null {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }

  clearToken(): void {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `Admin request failed: ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson?.error) errorMessage = errorJson.error;
      } catch {
        // ignore
      }
      if (response.status === 401) {
        this.clearToken();
      }
      throw new Error(errorMessage);
    }

    return (await response.json()) as T;
  }

  async login(username: string, password: string): Promise<{ token: string; admin: { username: string } }> {
    const data = await this.request<{
      success: boolean;
      token: string;
      admin: { username: string; role: string };
    }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async getOverview(): Promise<AdminOverviewResponse> {
    return await this.request<AdminOverviewResponse>('/admin/overview');
  }

  async toggleAi(userId: string, paused: boolean): Promise<{ success: boolean; user: AdminUser }> {
    return await this.request<{ success: boolean; user: AdminUser }>(`/admin/users/${userId}/toggle-ai`, {
      method: 'POST',
      body: JSON.stringify({ paused }),
    });
  }

  async getUserReels(userId: string): Promise<{ user_id: string; count: number; reels: AdminUserReel[] }> {
    return await this.request<{ user_id: string; count: number; reels: AdminUserReel[] }>(
      `/admin/users/${userId}/reels`
    );
  }
}

export const adminApi = new AdminApiClient();
