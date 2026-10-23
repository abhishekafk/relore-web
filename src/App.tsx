import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { queryClient } from './api/queryClient';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LandingPage } from './pages/LandingPage';
import { WelcomePage } from './pages/WelcomePage';
import { ConnectPage } from './pages/onboarding/ConnectPage';
import { FoldersPage } from './pages/onboarding/FoldersPage';
import { HomePage } from './pages/HomePage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { TermsPage } from './pages/TermsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SharePage } from './pages/SharePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { DevGallery } from './pages/DevGallery';
import { ReloadPrompt } from './components/common/ReloadPrompt';
import { InstallAppPrompt } from './components/common/InstallAppPrompt';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function RootRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [searchParams] = useSearchParams();
  const showLanding = searchParams.get('landing') === 'true';
  const codeParam = searchParams.get('code');

  useEffect(() => {
    if (codeParam) {
      sessionStorage.setItem('relore_pending_code', codeParam.toUpperCase());
    }
  }, [codeParam]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  // If user explicitly asks for ?landing=true, show LandingPage even if authenticated
  if (showLanding) {
    return <LandingPage />;
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // If authenticated but not finished onboarding, direct to connect
  if (user?.user_metadata?.onboarded !== true) {
    const target = codeParam ? `/welcome/connect?code=${encodeURIComponent(codeParam)}` : '/welcome/connect';
    return <Navigate to={target} replace />;
  }

  return <Navigate to="/app" replace />;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const codeParam = searchParams.get('code');

  useEffect(() => {
    if (codeParam) {
      sessionStorage.setItem('relore_pending_code', codeParam.toUpperCase());
    }
  }, [codeParam]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function DevLoginRoute() {
  const { mockSetUser } = useAuth();

  useEffect(() => {
    mockSetUser({
      id: 'usr-mock-123',
      email: 'abhi@example.com',
      user_metadata: {
        full_name: 'Abhi',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
        onboarded: true,
      },
    });
  }, [mockSetUser]);

  return <Navigate to="/app" replace />;
}

function DevOnboardRoute() {
  const { mockSetUser } = useAuth();

  useEffect(() => {
    mockSetUser({
      id: 'usr-mock-123',
      email: 'abhi@example.com',
      user_metadata: {
        full_name: 'Abhi',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80',
        onboarded: false,
      },
    });
  }, [mockSetUser]);

  return <Navigate to="/welcome/connect" replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRoute />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route
                path="/welcome/connect"
                element={
                  <ProtectedRoute>
                    <ConnectPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/welcome/folders"
                element={
                  <ProtectedRoute>
                    <FoldersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/landing" element={<LandingPage />} />
              <Route path="/welcome" element={<WelcomePage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/share" element={<SharePage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/dev/components" element={<DevGallery />} />
              <Route path="/dev/login" element={<DevLoginRoute />} />
              <Route path="/dev/onboard" element={<DevOnboardRoute />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ReloadPrompt />
            <InstallAppPrompt />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
