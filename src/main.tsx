import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

async function prepareApp(): Promise<void> {
  const shouldMock =
    import.meta.env.VITE_USE_MOCKS === 'true' ||
    !import.meta.env.VITE_SUPABASE_URL ||
    import.meta.env.VITE_SUPABASE_URL.includes('placeholder');

  if (shouldMock) {
    const { enableMocking } = await import('./mocks/browser');
    await enableMocking();
  }
}

prepareApp().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
