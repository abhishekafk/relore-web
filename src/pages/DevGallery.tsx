import { useState } from 'react';
import { Wordmark } from '../components/ui/Wordmark';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Chip } from '../components/ui/Chip';
import { Input } from '../components/ui/Input';
import { Toggle } from '../components/ui/Toggle';
import { Skeleton } from '../components/ui/Skeleton';
import { Avatar } from '../components/ui/Avatar';
import { CodeChip } from '../components/ui/CodeChip';
import { Banner } from '../components/ui/Banner';
import { EmptyState } from '../components/ui/EmptyState';
import { Toast } from '../components/ui/Toast';
import { Dialog } from '../components/ui/Dialog';
import { BottomSheet } from '../components/ui/BottomSheet';
import { CollectionTile } from '../components/ui/CollectionTile';
import { ReelCard } from '../components/ui/ReelCard';
import { AskBar } from '../components/ui/AskBar';
import { SourceBlock } from '../components/ui/SourceBlock';
import { ChatBubble } from '../components/ui/ChatBubble';
import { RoutineCard } from '../components/ui/RoutineCard';
import { CategoryIcon, type CategoryIconKey } from '../components/ui/CategoryIcon';
import {
  mockCollections,
  mockVaultItems,
  mockChatCitations,
  mockRoutineSteps,
} from '../mocks/fixtures';

export function DevGallery() {
  const [toggleState, setToggleState] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedChip, setSelectedChip] = useState('all');
  const [showToast, setShowToast] = useState(true);
  const [askBarText, setAskBarText] = useState('perm styling');

  const categories: CategoryIconKey[] = [
    'inbox',
    'hair_grooming',
    'skincare',
    'fashion_style',
    'fitness_gym',
    'food_recipes',
    'health_supplements',
    'movies_shows',
    'music',
    'entertainment',
    'places_travel',
    'tech_ai',
    'design_creative',
    'money_business',
    'learning_productivity',
    'other',
  ];

  const paletteColors = [
    { name: 'Canvas', hex: '#FBF5E9', role: 'Page background' },
    { name: 'Ink', hex: '#2A2623', role: 'Outlines & text' },
    { name: 'Accent', hex: '#F26B21', role: 'Terracotta orange' },
    { name: 'Primary Yellow', hex: '#FFC83D', role: 'Secondary buttons' },
    { name: 'Coral', hex: '#F2A093', role: 'Hair & Grooming' },
    { name: 'Lavender', hex: '#C9B6E4', role: 'Movies & Shows' },
    { name: 'Butter', hex: '#FFEAA7', role: 'Food & Recipes' },
    { name: 'Sage', hex: '#A9D5B5', role: 'Fitness & Gym' },
    { name: 'Pink', hex: '#F4B6C8', role: 'Skincare' },
    { name: 'Sky', hex: '#A8D1E7', role: 'Tech & Travel' },
    { name: 'Peach', hex: '#FCD1B6', role: 'Fashion & Fun' },
    { name: 'Mint', hex: '#BEE3DB', role: 'Learning' },
    { name: 'Deep Green', hex: '#1F4A3D', role: 'Dark accents' },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink p-4 sm:p-8 lg:p-12 max-w-6xl mx-auto space-y-12">
      {/* Header */}
      <header className="border-b-2 border-ink pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Wordmark size="lg" />
          <h1 className="font-fraunces text-2xl sm:text-3xl font-bold mt-2">
            Component Design Gallery
          </h1>
          <p className="font-sans text-sm text-ink-muted mt-1">
            Tactile sticker design system, warm cream canvas, 2px ink borders, self-hosted typography.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="accent">Phase 2 Gate</Badge>
          <Badge variant="default">WCAG 2.2 AA</Badge>
        </div>
      </header>

      {/* 1. Color Palette Tokens */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">1. Palette & Surface Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {paletteColors.map((c) => {
            const isDark = c.hex === '#1F4A3D' || c.hex === '#2A2623';
            return (
              <div
                key={c.name}
                className="p-3 rounded-2xl border-2 border-ink sticker-shadow flex flex-col justify-between h-28"
                style={{ backgroundColor: c.hex }}
              >
                <div className="flex justify-between items-start">
                  <span
                    className={`font-sans font-bold text-xs drop-shadow-xs ${
                      isDark ? 'text-canvas' : 'text-ink'
                    }`}
                  >
                    {c.name}
                  </span>
                </div>
                <div className="mt-auto">
                  <span
                    className={`font-mono text-[11px] font-bold block px-1 rounded-sm w-fit border border-ink ${
                      isDark ? 'bg-ink text-canvas' : 'bg-white/70 text-ink'
                    }`}
                  >
                    {c.hex}
                  </span>
                  <span
                    className={`text-[10px] block truncate mt-0.5 ${
                      isDark ? 'text-[#EFE8D8]' : 'text-ink'
                    }`}
                  >
                    {c.role}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Typography Scale */}
      <section className="space-y-4 bg-white p-6 rounded-[28px] border-2 border-ink sticker-shadow">
        <h2 className="font-fraunces text-2xl font-bold">2. Typography Scale</h2>
        <div className="space-y-3">
          <div>
            <span className="text-xs text-ink-muted block mb-1">Fraunces 700 (Headline Display)</span>
            <div className="font-fraunces text-3xl sm:text-4xl font-bold text-ink">
              Your saved reels, organized & searchable.
            </div>
          </div>
          <div>
            <span className="text-xs text-ink-muted block mb-1">Caveat 700 (Handwritten Marginalia)</span>
            <div className="font-caveat text-2xl font-bold text-accent">
              ★ Tip: DM any reel link to @relore.ai to add it instantly to your lore!
            </div>
          </div>
          <div>
            <span className="text-xs text-ink-muted block mb-1">DM Sans 500 (Interface Body & Inputs)</span>
            <div className="font-sans text-sm sm:text-base text-ink leading-relaxed">
              Every save is transcribed, categorized into topic collections, and queryable with hybrid vector search.
            </div>
          </div>
        </div>
      </section>

      {/* 3. Buttons & Action Elements */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">3. Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary Solid</Button>
          <Button variant="secondary">Secondary Yellow</Button>
          <Button variant="ghost">Ghost Outline</Button>
          <Button variant="danger">Danger Action</Button>
          <Button variant="primary" isLoading>
            Loading Button
          </Button>
          <Button variant="primary" disabled>
            Disabled State
          </Button>
          <Button variant="secondary" size="sm">
            Small Button
          </Button>
          <Button variant="primary" size="lg">
            Large Button
          </Button>
        </div>
      </section>

      {/* 4. Badges & Chips */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">4. Badges & Filter Chips</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">Default Badge</Badge>
          <Badge variant="accent">Accent Sparkle</Badge>
          <Badge variant="pastel" pastelColor="#F2A093">
            Hair & Grooming
          </Badge>
          <Badge variant="pastel" pastelColor="#FFEAA7">
            Food & Recipes
          </Badge>
          <Badge variant="pastel" pastelColor="#A9D5B5">
            Fitness & Gym
          </Badge>
          <Badge variant="dark">Dark Forest</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Chip
            selected={selectedChip === 'all'}
            onClick={() => setSelectedChip('all')}
            count={11}
          >
            All Saves
          </Chip>
          <Chip
            selected={selectedChip === 'inbox'}
            onClick={() => setSelectedChip('inbox')}
            count={2}
          >
            Inbox
          </Chip>
          <Chip
            selected={selectedChip === 'recipes'}
            onClick={() => setSelectedChip('recipes')}
            count={4}
          >
            Recipes
          </Chip>
          <Chip
            selected={selectedChip === 'hair'}
            onClick={() => setSelectedChip('hair')}
            count={3}
          >
            Grooming
          </Chip>
        </div>
      </section>

      {/* 5. Category Icons */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">5. Hand-Drawn Category Icons (2px Stroke)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <div
              key={cat}
              className="p-3 bg-white rounded-2xl border-2 border-ink flex flex-col items-center justify-center gap-2 text-center sticker-shadow"
            >
              <div className="w-10 h-10 rounded-full bg-[#EFE8D8] border border-ink flex items-center justify-center text-ink">
                <CategoryIcon name={cat} size={22} />
              </div>
              <span className="text-[11px] font-bold font-sans text-ink truncate w-full">
                {cat.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Collection Tiles */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">6. Collection Tiles (Pinned Inbox First)</h2>
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1">
          <CollectionTile
            id="inbox"
            name="Inbox"
            reelCount={2}
            isSelected={selectedChip === 'inbox'}
            onClick={() => setSelectedChip('inbox')}
          />
          {mockCollections.map((col) => (
            <CollectionTile
              key={col.id}
              id={col.id}
              name={col.name}
              categoryKey={col.system_category}
              reelCount={col.reel_count}
              isSelected={selectedChip === col.id}
              onClick={() => setSelectedChip(col.id)}
            />
          ))}
        </div>
      </section>

      {/* 7. Reel Cards */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">7. Reel Cards (4 Card States)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* State 1: Ready Single Video */}
          <ReelCard
            item={mockVaultItems[0]}
            onClick={() => alert('Clicked reel ' + mockVaultItems[0].title)}
          />

          {/* State 2: Ready Carousel (Slide Count Badge) */}
          <ReelCard
            item={mockVaultItems[1]}
            onClick={() => alert('Clicked carousel ' + mockVaultItems[1].title)}
          />

          {/* State 3: Pending / Saving Progress */}
          <ReelCard item={mockVaultItems[4]} />

          {/* State 4: Failed State with Retry Button */}
          <ReelCard
            item={mockVaultItems[5]}
            onRetry={() => alert('Retrying save for item 6')}
          />
        </div>
      </section>

      {/* 8. AskBar & Search Affordance */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">8. Ask Bar (Search & ✦ Ask Pill)</h2>
        <div className="max-w-xl">
          <AskBar
            value={askBarText}
            onChange={setAskBarText}
            onSearch={(q) => alert('Search triggered: ' + q)}
            onAsk={(q) => alert('Ask semantic question: ' + q)}
          />
        </div>
      </section>

      {/* 9. CodeChip, Avatars, Toggles, Inputs, Skeletons */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">9. Interactive Utilities & Inputs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-[28px] border-2 border-ink sticker-shadow">
          <div className="space-y-4">
            <div>
              <span className="text-xs text-ink-muted block mb-1">Standard Form Input</span>
              <Input label="Collection Name" placeholder="e.g. Italian Pasta Recipes" />
            </div>
            <div>
              <span className="text-xs text-ink-muted block mb-1">Input with Error State</span>
              <Input
                label="Reel Link"
                defaultValue="https://example.com/not-instagram"
                error="Paste a valid Instagram reel or post link."
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="text-xs text-ink-muted block mb-1">Linking Code</span>
                <CodeChip code="RL-7K2M9X" />
              </div>
              <div>
                <span className="text-xs text-ink-muted block mb-1">Avatars</span>
                <div className="flex items-center gap-2">
                  <Avatar name="Abhishek" size="lg" />
                  <Avatar name="Relore" size="md" />
                  <Avatar name="User" size="sm" />
                </div>
              </div>
            </div>
            <div>
              <span className="text-xs text-ink-muted block mb-1">Accessible Toggle</span>
              <Toggle
                checked={toggleState}
                onChange={setToggleState}
                label={toggleState ? 'Auto-classify: On' : 'Auto-classify: Off'}
              />
            </div>
            <div>
              <span className="text-xs text-ink-muted block mb-1">Warm Shimmer Skeletons</span>
              <div className="flex gap-3">
                <Skeleton className="w-16 h-16 rounded-2xl" />
                <div className="flex-1 space-y-2 py-1">
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                  <Skeleton className="h-3 w-1/2 rounded-md" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Banners & Notifications */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">10. Banners & Toasts</h2>
        <div className="space-y-3">
          <Banner
            variant="offline"
            title="You're offline."
            message="Showing your cached lore. New saves will sync when reconnected."
            actionText="Retry"
            onAction={() => alert('Checking connection...')}
          />
          <Banner
            variant="warning"
            title="Save limit alert."
            message="You've imported 8 reels this hour. Resets at 18:00 UTC."
          />
          <Banner
            variant="info"
            message="✨ 2 new suggestions found for your unorganized recipes."
            actionText="Review"
            onAction={() => alert('Opening suggestions')}
          />
        </div>

        {showToast && (
          <div className="pt-2">
            <Toast
              id="t1"
              type="success"
              message="Added to your lore ✦"
              durationMs={0}
              onDismiss={() => setShowToast(false)}
            />
          </div>
        )}
      </section>

      {/* 11. Chat Bubble & Citations */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">11. Ask Conversational Chat & Citations</h2>
        <div className="space-y-4">
          <ChatBubble role="user" content="How do I style straight hair with a Korean perm?" />
          <ChatBubble
            role="assistant"
            content="Based on your saved reels, a loose perm Korean flow style adds natural wavy texture to flat straight hair using wide rods. You can maintain it with a sea salt spray and regular moisturizing leave-in conditioner."
            citations={mockChatCitations}
            onCitationClick={(id) => alert('Open referenced reel: ' + id)}
          />
          <div className="pt-2">
            <span className="text-xs text-ink-muted block mb-2 font-bold uppercase tracking-wider">
              Standalone Citation Pill:
            </span>
            <SourceBlock
              citation={mockChatCitations[0]}
              onClick={(id) => alert('Clicked standalone source block: ' + id)}
            />
          </div>
        </div>
      </section>

      {/* 12. Routine Card */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">12. Routine Card (Protocol Sequence)</h2>
        <RoutineCard
          title="Daily Protocol: Sensitive Skin Barrier Repair"
          steps={mockRoutineSteps}
          gapsNote="Note: Step 3 (Moisturizer & SPF) was suggested by Relore to complete the sequence, as no specific sunscreen reel was found in your saves."
          onStepClick={(id) => alert('View source reel: ' + id)}
        />
      </section>

      {/* 13. Empty States */}
      <section className="space-y-4">
        <h2 className="font-fraunces text-2xl font-bold">13. Empty States</h2>
        <div className="bg-white rounded-[28px] border-2 border-ink sticker-shadow">
          <EmptyState
            illustrationSrc="/src/assets/illustrations/no_results.svg"
            title="Nothing in your lore matches that yet"
            description="Try searching with fewer words, or DM a new reel to @relore.ai on Instagram to add it to your saves."
            actionText="Clear Search"
            onAction={() => setAskBarText('')}
          />
        </div>
      </section>

      {/* 14. Dialog & Drawer Controls */}
      <section className="space-y-4 pb-12">
        <h2 className="font-fraunces text-2xl font-bold">14. Modal Dialog & BottomSheet Drawer</h2>
        <div className="flex gap-4">
          <Button variant="danger" onClick={() => setIsDialogOpen(true)}>
            Open Confirmation Dialog
          </Button>
          <Button variant="secondary" onClick={() => setIsSheetOpen(true)}>
            Open BottomSheet Drawer
          </Button>
        </div>

        {/* Dialog */}
        <Dialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          title="Remove from your lore?"
          description="This reel will be removed from your personal vault and collections. The original post on Instagram remains unchanged."
          confirmText="Remove Save"
          cancelText="Keep"
          isDestructive
          onConfirm={() => {
            alert('Removed save');
            setIsDialogOpen(false);
          }}
        />

        {/* BottomSheet */}
        <BottomSheet
          isOpen={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          title="Add to Collection"
        >
          <div className="space-y-4 py-2">
            <p className="text-sm text-ink-muted">
              Choose which collections should file this save:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {mockCollections.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="p-3 bg-white border-2 border-ink rounded-2xl flex items-center justify-between cursor-pointer hover:bg-canvas"
                >
                  <span className="font-bold text-xs">{c.name}</span>
                  <input type="checkbox" className="w-4 h-4 rounded border-ink" defaultChecked />
                </div>
              ))}
            </div>
            <div className="pt-4 flex justify-end">
              <Button variant="primary" onClick={() => setIsSheetOpen(false)}>
                Save Changes
              </Button>
            </div>
          </div>
        </BottomSheet>
      </section>
    </div>
  );
}
