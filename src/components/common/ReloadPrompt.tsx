import { useRegisterSW } from 'virtual:pwa-register/react';
import { Toast } from '../ui/Toast';

export function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      if (r) {
        console.log('Relore Service Worker registered.');
      }
    },
    onRegisterError(error) {
      console.error('Relore Service Worker registration error:', error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200"
      role="region"
      aria-label="Application update notification"
    >
      <Toast
        message="New version ready ✦"
        actionLabel="Refresh"
        onAction={() => updateServiceWorker(true)}
        onDismiss={() => setNeedRefresh(false)}
      />
    </div>
  );
}
