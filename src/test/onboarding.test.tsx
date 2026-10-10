import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { copy } from '../copy/en';
import { getCollectionBgColor } from '../design/collectionColors';
import { GoogleSignInButton } from '../components/ui/GoogleSignInButton';
import { WelcomePage } from '../pages/WelcomePage';
import { TermsPage } from '../pages/TermsPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { AuthProvider } from '../context/AuthContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../api/queryClient';

describe('Phase 3: Onboarding & Auth Unit Tests', () => {
  describe('Copy Deck & Preset Configurations', () => {
    it('has exact editorial copy for brand and onboarding steps', () => {
      expect(copy.brand.tagline).toBe('Everything you save, finally findable.');
      expect(copy.brand.handwrittenNote).toBe('your reels, remembered.');
      expect(copy.onboarding.step1Title).toBe('Connect Instagram');
      expect(copy.onboarding.step2Title).toBe('Starter folders');
    });

    it('contains the starter folder presets with correct titles', () => {
      expect(copy.onboarding.presets.length).toBeGreaterThanOrEqual(4);
      const names = copy.onboarding.presets.map((p) => p.name);
      expect(names).toContain('Recreate someday');
      expect(names).toContain('Try this week');
      expect(names).toContain('Inspo');
      expect(names).toContain('For later');
    });

    it('assigns valid warm pastel background colors for all presets', () => {
      copy.onboarding.presets.forEach((preset) => {
        const color = getCollectionBgColor(preset.name, preset.name);
        expect(color).toMatch(/^#[0-9A-F]{6}$/i);
      });
    });
  });

  describe('GoogleSignInButton Component', () => {
    it('renders with standard Google button label and icon', () => {
      const handleClick = vi.fn();
      render(<GoogleSignInButton onClick={handleClick} />);

      const button = screen.getByRole('button', { name: /continue with google/i });
      expect(button).toBeTruthy();
      expect(button.textContent).toContain('Continue with Google');
    });

    it('shows loading state when isLoading is true', () => {
      render(<GoogleSignInButton onClick={vi.fn()} isLoading={true} />);
      const button = screen.getByRole('button');
      expect(button.getAttribute('disabled')).not.toBeNull();
      expect(button.textContent).toContain('Connecting...');
    });
  });

  describe('WelcomePage Component', () => {
    it('renders editorial headline, hero sticker, and Google sign in button', () => {
      render(
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter>
              <WelcomePage />
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>
      );

      expect(screen.getByText('Everything you save, finally findable.')).toBeTruthy();
      expect(screen.getByText('your reels, remembered.')).toBeTruthy();
      expect(screen.getByRole('button', { name: /continue with google/i })).toBeTruthy();
      expect(screen.getByText('Terms of Service')).toBeTruthy();
      expect(screen.getByText('Privacy Policy')).toBeTruthy();
    });
  });

  describe('TermsPage & PrivacyPage', () => {
    it('renders TermsPage with back link and section headings', () => {
      render(
        <MemoryRouter>
          <TermsPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1, name: /terms of service/i })).toBeTruthy();
      expect(screen.getByText(/1\. What Relore does/i)).toBeTruthy();
      expect(screen.getByRole('link', { name: /back/i })).toBeTruthy();
    });

    it('renders PrivacyPage with back link and section headings', () => {
      render(
        <MemoryRouter>
          <PrivacyPage />
        </MemoryRouter>
      );

      expect(screen.getByRole('heading', { level: 1, name: /privacy policy/i })).toBeTruthy();
      expect(screen.getByText(/1\. Information we collect/i)).toBeTruthy();
      expect(screen.getByRole('link', { name: /back/i })).toBeTruthy();
    });
  });
});
