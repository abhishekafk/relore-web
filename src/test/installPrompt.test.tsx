import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { InstallAppPrompt } from '../components/common/InstallAppPrompt';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', email: 'test@example.com' },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

describe('InstallAppPrompt Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders when relore-open-install-prompt custom event is triggered', async () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <InstallAppPrompt />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Save to Home Screen/i)).toBeNull();

    act(() => {
      window.dispatchEvent(new CustomEvent('relore-open-install-prompt'));
    });

    expect(screen.getByText(/Save to Home Screen/i)).toBeTruthy();
  });

  it('snoozes in localStorage when dismissed via close button', async () => {
    render(
      <MemoryRouter initialEntries={['/app']}>
        <InstallAppPrompt />
      </MemoryRouter>
    );

    act(() => {
      window.dispatchEvent(new CustomEvent('relore-open-install-prompt'));
    });

    const closeBtn = screen.getByLabelText(/Dismiss install prompt/i);
    act(() => {
      fireEvent.click(closeBtn);
    });

    expect(screen.queryByText(/Save to Home Screen/i)).toBeNull();
    const dismissedUntil = localStorage.getItem('relore_pwa_prompt_dismissed_until');
    expect(dismissedUntil).toBeTruthy();
    expect(Number(dismissedUntil)).toBeGreaterThan(Date.now());
  });

  it('triggers prompt after 35 seconds of activity on /app route', async () => {
    vi.useFakeTimers();

    render(
      <MemoryRouter initialEntries={['/app']}>
        <InstallAppPrompt />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Save to Home Screen/i)).toBeNull();

    act(() => {
      vi.advanceTimersByTime(35000);
    });

    expect(screen.getByText(/Save to Home Screen/i)).toBeTruthy();

    vi.useRealTimers();
  });
});
