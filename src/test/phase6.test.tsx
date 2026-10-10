import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { MobileBottomBar } from '../components/ui/MobileBottomBar';
import { ProfileSettingsLayer } from '../components/profile/ProfileSettingsLayer';
import { api } from '../api/client';

const mockSignOut = vi.fn();
const mockUser = {
  id: 'usr-123',
  email: 'abhishek@example.com',
  user_metadata: {
    full_name: 'Abhishek Sharma',
    avatar_url: 'https://example.com/avatar.jpg',
  },
};

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    session: null,
    isAuthenticated: true,
    isLoading: false,
    signInWithGoogle: vi.fn(),
    signOut: mockSignOut,
    refreshUser: vi.fn(),
  }),
}));

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

describe('Phase 6: Settings, Legal, 404, ErrorBoundary & Mobile Bar Unit Tests', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = createTestQueryClient();
    sessionStorage.clear();
  });

  // 1. NotFoundPage
  describe('NotFoundPage Component', () => {
    it('renders editorial 404 header, note, and return button', () => {
      render(
        <MemoryRouter>
          <NotFoundPage />
        </MemoryRouter>
      );

      expect(screen.getByText('404')).toBeTruthy();
      expect(screen.getByText('Lost in the lore')).toBeTruthy();
      expect(screen.getByText("The page you're looking for doesn't exist or has moved.")).toBeTruthy();
      expect(screen.getByText('Back to your lore')).toBeTruthy();
    });
  });

  // 2. ErrorBoundary
  describe('ErrorBoundary Component', () => {
    function Bomb(): React.ReactElement {
      throw new Error('Test crash in reel rendering');
    }

    it('catches render errors and displays fallback UI', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ErrorBoundary>
          <Bomb />
        </ErrorBoundary>
      );

      expect(screen.getByText('Something slipped between the reels')).toBeTruthy();
      expect(screen.getByText('An unexpected error occurred while loading this view.')).toBeTruthy();
      expect(screen.getByText('Test crash in reel rendering')).toBeTruthy();
      expect(screen.getByText('Refresh page')).toBeTruthy();
      expect(screen.getByText('Return home')).toBeTruthy();

      spy.mockRestore();
    });
  });

  // 3. MobileBottomBar
  describe('MobileBottomBar Component', () => {
    it('renders 5 navigation items and triggers corresponding callbacks', () => {
      const onHome = vi.fn();
      const onAsk = vi.fn();
      const onAdd = vi.fn();
      const onCollections = vi.fn();
      const onProfile = vi.fn();

      render(
        <MobileBottomBar
          activeTab="home"
          onHome={onHome}
          onAsk={onAsk}
          onAdd={onAdd}
          onCollections={onCollections}
          onProfile={onProfile}
        />
      );

      expect(screen.getByLabelText('Home')).toBeTruthy();
      expect(screen.getByLabelText('Ask your lore')).toBeTruthy();
      expect(screen.getByLabelText('Add save')).toBeTruthy();
      expect(screen.getByLabelText('Manage folders')).toBeTruthy();
      expect(screen.getByLabelText('Profile and settings')).toBeTruthy();

      fireEvent.click(screen.getByLabelText('Ask your lore'));
      expect(onAsk).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByLabelText('Add save'));
      expect(onAdd).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByLabelText('Manage folders'));
      expect(onCollections).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByLabelText('Profile and settings'));
      expect(onProfile).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByLabelText('Home'));
      expect(onHome).toHaveBeenCalledTimes(1);
    });
  });

  // 4. ProfileSettingsLayer
  describe('ProfileSettingsLayer Component', () => {
    it('renders user details, linked accounts, and legal links', async () => {
      vi.spyOn(api, 'getLinkedAccounts').mockResolvedValueOnce({
        accounts: [
          {
            id: 'acc-1',
            instagram_username: 'abhi_reels',
            linked_at: '2026-10-01T12:00:00Z',
          },
        ],
      });

      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfileSettingsLayer
              isOpen={true}
              onClose={vi.fn()}
              onToast={vi.fn()}
            />
          </MemoryRouter>
        </QueryClientProvider>
      );

      // Identity
      expect(screen.getByText('Abhishek Sharma')).toBeTruthy();
      expect(screen.getByText('abhishek@example.com')).toBeTruthy();

      // Linked accounts
      await waitFor(() => {
        expect(screen.getByText('@abhi_reels')).toBeTruthy();
      });
      expect(screen.getByText('Saves stay in your lore even if you unlink.')).toBeTruthy();

      // Legal links
      expect(screen.getByText('Terms of Service')).toBeTruthy();
      expect(screen.getByText('Privacy Policy')).toBeTruthy();
      expect(screen.getByText('Install Relore app')).toBeTruthy();
      expect(screen.getByText('Delete account & lore')).toBeTruthy();
    });

    it('triggers unlinking confirmation dialog and executes unlink mutation', async () => {
      vi.spyOn(api, 'getLinkedAccounts').mockResolvedValueOnce({
        accounts: [
          {
            id: 'acc-1',
            instagram_username: 'abhi_reels',
            linked_at: '2026-10-01T12:00:00Z',
          },
        ],
      });
      const unlinkSpy = vi.spyOn(api, 'unlinkAccount').mockResolvedValueOnce({
        success: true,
        message: 'Account unlinked',
      });
      const toastMock = vi.fn();

      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfileSettingsLayer
              isOpen={true}
              onClose={vi.fn()}
              onToast={toastMock}
            />
          </MemoryRouter>
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('@abhi_reels')).toBeTruthy();
      });

      // Click Unlink
      fireEvent.click(screen.getByRole('button', { name: 'Unlink' }));

      // Confirm dialog appears
      expect(screen.getByText('Unlink account?')).toBeTruthy();
      expect(screen.getByText(/Unlink @abhi_reels\? Your saves will stay in your lore/)).toBeTruthy();

      // Confirm
      const confirmBtn = screen.getByRole('button', { name: 'Unlink account' });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(unlinkSpy).toHaveBeenCalledWith('acc-1');
        expect(toastMock).toHaveBeenCalledWith('Account unlinked');
      });
    });

    it('opens add account modal and displays generated linking code', async () => {
      vi.spyOn(api, 'getLinkedAccounts').mockResolvedValueOnce({ accounts: [] });
      vi.spyOn(api, 'generateLinkingCode').mockResolvedValueOnce({
        code: 'RL-8H4P2K',
        expires_at: '2026-10-10T15:00:00Z',
      });

      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfileSettingsLayer
              isOpen={true}
              onClose={vi.fn()}
              onToast={vi.fn()}
            />
          </MemoryRouter>
        </QueryClientProvider>
      );

      // Click connect handle
      const connectBtn = screen.getByRole('button', { name: 'Connect handle' });
      fireEvent.click(connectBtn);

      await waitFor(() => {
        expect(screen.getByText('RL-8H4P2K')).toBeTruthy();
      });
      expect(screen.getByText('Expires in 10 minutes')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Copy code' })).toBeTruthy();
    });

    it('requires typing DELETE to activate permanent account deletion', async () => {
      vi.spyOn(api, 'getLinkedAccounts').mockResolvedValueOnce({ accounts: [] });
      const deleteSpy = vi.spyOn(api, 'deleteAccount').mockResolvedValueOnce({
        success: true,
        message: 'Account deleted',
      });
      const toastMock = vi.fn();

      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfileSettingsLayer
              isOpen={true}
              onClose={vi.fn()}
              onToast={toastMock}
            />
          </MemoryRouter>
        </QueryClientProvider>
      );

      // Click Delete account button
      const openDeleteBtn = screen.getByRole('button', { name: 'Delete account & lore' });
      fireEvent.click(openDeleteBtn);

      expect(screen.getByText('Delete everything?')).toBeTruthy();
      const confirmBtn = screen.getByRole('button', { name: 'Permanently delete account' }) as HTMLButtonElement;
      expect(confirmBtn.disabled).toBe(true);

      // Type partial
      const input = screen.getByPlaceholderText('DELETE');
      fireEvent.change(input, { target: { value: 'DEL' } });
      expect(confirmBtn.disabled).toBe(true);

      // Type full DELETE
      fireEvent.change(input, { target: { value: 'DELETE' } });
      expect(confirmBtn.disabled).toBe(false);

      // Submit deletion
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(deleteSpy).toHaveBeenCalledTimes(1);
        expect(toastMock).toHaveBeenCalledWith('Account and personal lore deleted');
        expect(mockSignOut).toHaveBeenCalled();
      });
    });

    it('calls signOut when Sign out button is clicked', () => {
      vi.spyOn(api, 'getLinkedAccounts').mockResolvedValueOnce({ accounts: [] });
      const onClose = vi.fn();

      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <ProfileSettingsLayer
              isOpen={true}
              onClose={onClose}
              onToast={vi.fn()}
            />
          </MemoryRouter>
        </QueryClientProvider>
      );

      const signOutBtn = screen.getByRole('button', { name: 'Sign out' });
      fireEvent.click(signOutBtn);

      expect(onClose).toHaveBeenCalled();
      expect(mockSignOut).toHaveBeenCalledTimes(1);
    });
  });
});
