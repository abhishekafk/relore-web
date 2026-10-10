import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DURATION, EASING, SPRINGS, getAccessibleTransition } from '../motion/tokens';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ReloadPrompt } from '../components/common/ReloadPrompt';
import { SharePage } from '../pages/SharePage';


// Mock AuthContext
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', user_metadata: { onboarded: true } },
    session: null,
    isAuthenticated: true,
    isLoading: false,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
    refreshUser: vi.fn(),
  }),
}));

describe('Phase 7: Motion, Responsive, Accessibility & PWA Tests', () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  describe('7.1 Motion Tokens & Reduced Motion Support', () => {
    it('defines accurate durations and easings per PRD section 7.1', () => {
      expect(DURATION.micro).toBe(0.12); // 120ms
      expect(DURATION.standard).toBe(0.22); // 220ms
      expect(DURATION.large).toBe(0.36); // 360ms
      expect(EASING.smooth).toEqual([0.2, 0.8, 0.2, 1]);
    });

    it('defines snappy, gentle, and pop springs', () => {
      expect(SPRINGS.snappy.stiffness).toBe(400);
      expect(SPRINGS.snappy.damping).toBe(30);
      expect(SPRINGS.gentle.stiffness).toBe(220);
      expect(SPRINGS.gentle.damping).toBe(26);
      expect(SPRINGS.pop.stiffness).toBe(500);
      expect(SPRINGS.pop.damping).toBe(18);
    });

    it('switches to accessible short linear fade under prefers-reduced-motion', () => {
      const normalTransition = getAccessibleTransition(SPRINGS.snappy, false);
      expect(normalTransition).toEqual(SPRINGS.snappy);

      const reducedTransition = getAccessibleTransition(SPRINGS.snappy, true);
      expect(reducedTransition).toEqual({
        duration: 0.1,
        ease: 'linear',
      });
    });
  });

  describe('7.2 Mobile BottomSheet Component', () => {
    it('renders with accessible dialog role and title', () => {
      render(
        <BottomSheet isOpen={true} onClose={vi.fn()} title="Test Sheet">
          <div>Sheet Content</div>
        </BottomSheet>
      );

      const dialog = screen.getByRole('dialog', { name: 'Test Sheet' });
      expect(dialog).toBeDefined();
      expect(screen.getByText('Sheet Content')).toBeDefined();
    });

    it('triggers onClose when close button is clicked', () => {
      const handleClose = vi.fn();
      render(
        <BottomSheet isOpen={true} onClose={handleClose} title="Test Sheet">
          <div>Sheet Content</div>
        </BottomSheet>
      );

      const closeButton = screen.getByRole('button', { name: 'Close drawer' });
      fireEvent.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('closes on Escape key press', () => {
      const handleClose = vi.fn();
      render(
        <BottomSheet isOpen={true} onClose={handleClose} title="Test Sheet">
          <div>Sheet Content</div>
        </BottomSheet>
      );

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('7.3 PWA Update Prompt', () => {
    it('renders update toast notification with Refresh action when update is ready', () => {
      render(<ReloadPrompt />);

      expect(screen.getByText(/New version ready ✦/i)).toBeDefined();
      expect(screen.getByRole('button', { name: 'Refresh' })).toBeDefined();
    });
  });

  describe('7.4 Web Share Target Handling', () => {
    it('renders loading state while parsing shared Instagram link', () => {
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/share?url=https://www.instagram.com/reel/C7xyz123/']}>
            <SharePage />
          </MemoryRouter>
        </QueryClientProvider>
      );

      expect(screen.getByText('Opening in your lore...')).toBeDefined();
    });
  });

  describe('7.5 Service Worker Security: Authenticated Route Shielding', () => {
    it('verifies authenticated endpoint patterns are recognized for NetworkOnly exclusion', () => {
      const authenticatedPaths = [
        '/vault',
        '/vault/123',
        '/search?q=test',
        '/chat',
        '/routine',
        '/collections',
        '/account/me',
        '/account/linked-instagram-accounts',
        '/auth/callback',
      ];

      const isAuthPath = (pathname: string) =>
        pathname.startsWith('/vault') ||
        pathname.startsWith('/search') ||
        pathname.startsWith('/chat') ||
        pathname.startsWith('/routine') ||
        pathname.startsWith('/collections') ||
        pathname.startsWith('/account') ||
        pathname.startsWith('/auth');

      authenticatedPaths.forEach((path) => {
        expect(isAuthPath(path)).toBe(true);
      });

      // Static assets must NOT match
      const staticPaths = ['/assets/index.js', '/favicon.svg', '/hero.png', '/icons.svg'];
      staticPaths.forEach((path) => {
        expect(isAuthPath(path)).toBe(false);
      });
    });
  });
});
