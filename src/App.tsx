import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './api/queryClient';
import { DevGallery } from './pages/DevGallery';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/dev/components" element={<DevGallery />} />
          <Route path="/" element={<DevGallery />} />
          <Route path="*" element={<Navigate to="/dev/components" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
