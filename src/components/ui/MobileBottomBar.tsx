import { Home, Sparkles, Plus, Folder, User } from 'lucide-react';

interface MobileBottomBarProps {
  activeTab?: 'home' | 'ask' | 'collections' | 'profile';
  onHome: () => void;
  onAsk: () => void;
  onAdd: () => void;
  onCollections: () => void;
  onProfile: () => void;
}

export function MobileBottomBar({
  activeTab = 'home',
  onHome,
  onAsk,
  onAdd,
  onCollections,
  onProfile,
}: MobileBottomBarProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-4 inset-x-0 mx-auto w-[calc(100%-2rem)] max-w-sm z-[60] bg-white/95 backdrop-blur-md border-2 border-ink rounded-full px-3 py-1.5 sticker-shadow flex items-center justify-between"
    >
      {/* 1. Home */}
      <button
        type="button"
        onClick={onHome}
        aria-label="Home"
        className={`flex flex-col items-center justify-center p-2 rounded-full min-w-[44px] min-h-[44px] cursor-pointer transition-colors ${
          activeTab === 'home' ? 'text-accent' : 'text-ink hover:text-ink/70'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-bold mt-0.5">Home</span>
      </button>

      {/* 2. Ask */}
      <button
        type="button"
        onClick={onAsk}
        aria-label="Ask your lore"
        className={`flex flex-col items-center justify-center p-2 rounded-full min-w-[44px] min-h-[44px] cursor-pointer transition-colors ${
          activeTab === 'ask' ? 'text-accent' : 'text-ink hover:text-ink/70'
        }`}
      >
        <Sparkles className="w-5 h-5 text-accent" />
        <span className="text-[10px] font-bold mt-0.5">Ask</span>
      </button>

      {/* 3. Center "+" Add Button */}
      <button
        type="button"
        onClick={onAdd}
        aria-label="Add save"
        className="w-11 h-11 rounded-full bg-accent text-white border-2 border-ink flex items-center justify-center sticker-shadow -translate-y-1 hover:scale-105 active:scale-95 transition-all cursor-pointer focus-ring shadow-sm"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* 4. Folders / Collections */}
      <button
        type="button"
        onClick={onCollections}
        aria-label="Manage folders"
        className={`flex flex-col items-center justify-center p-2 rounded-full min-w-[44px] min-h-[44px] cursor-pointer transition-colors ${
          activeTab === 'collections' ? 'text-accent' : 'text-ink hover:text-ink/70'
        }`}
      >
        <Folder className="w-5 h-5" />
        <span className="text-[10px] font-bold mt-0.5">Folders</span>
      </button>

      {/* 5. Profile */}
      <button
        type="button"
        onClick={onProfile}
        aria-label="Profile and settings"
        className={`flex flex-col items-center justify-center p-2 rounded-full min-w-[44px] min-h-[44px] cursor-pointer transition-colors ${
          activeTab === 'profile' ? 'text-accent' : 'text-ink hover:text-ink/70'
        }`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-bold mt-0.5">Profile</span>
      </button>
    </nav>
  );
}
