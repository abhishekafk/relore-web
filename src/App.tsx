import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { queryClient } from './api/queryClient';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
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

function RootRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <WelcomePage />;
  }

  // If authenticated but not finished onboarding, direct to connect
  if (user?.user_metadata?.onboarded !== true) {
    return <Navigate to="/welcome/connect" replace />;
  }

  return <HomePage />;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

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
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/share" element={<SharePage />} />
              <Route path="/dev/components" element={<DevGallery />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ReloadPrompt />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
