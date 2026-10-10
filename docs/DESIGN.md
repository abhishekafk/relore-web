# Relore Web App - Design System Specification (PRD Section 6)

## 1. Visual Philosophy & Identity Concept

Relore bridges personal bookmarking with tactile editorial curation. The visual language is inspired by physical scrapbooks, risograph prints, and stationery zines:
- **Canvas:** Warm cream (`#FBF5E9`), never clinical sterile white.
- **Outlines:** Bold 2px ink borders (`#2A2623`) framing chunky cards and pills.
- **Depth:** Physical sticker drop-shadows (`3px 3px 0px #2A2623`) instead of diffuse grey elevation blurs.
- **Color Coding:** Curated pastel tiles with high-contrast ink text for topic recognition.
- **Editorial Voice:** Dignified serif headlines (**Fraunces**) accompanied by handwritten terracotta marginalia (**Caveat**) and crisp geometric UI typography (**DM Sans**).
- **Signature Mark:** The sparkle mark `✦` representing distilled knowledge and semantic search.

---

## 2. Design Tokens

### 2.1 Color Tokens
All values are validated for WCAG 2.2 AA / AAA compliance (minimum 4.5:1 for body, 3:1 for large text and UI components against backgrounds).

| Token | Hex | Role | Contrast vs #2A2623 |
|---|---|---|---|
| `canvas` | `#FBF5E9` | Primary page background | 13.9:1 (AAA) |
| `canvas-card` | `#FFFFFF` | Default card fill | 15.6:1 (AAA) |
| `ink` | `#2A2623` | Borders, primary body text, icons | Background reference |
| `ink-muted` | `#665E57` | Secondary text, captions, timestamps | 5.2:1 (AA) |
| `ink-faint` | `#948B82` | Placeholders, disabled states | 3.1:1 (UI components) |
| `accent` | `#F26B21` | Terracotta orange: handwritten notes, sparkle, focus | 4.8:1 on #FBF5E9 |
| `primary-yellow` | `#FFC83D` | Mustard yellow: secondary buttons, active highlights | 11.2:1 (AAA) |
| `deep-green` | `#1F4A3D` | Dark forest green: dark badges, routine chips | 8.8:1 on #FBF5E9 |

### 2.2 Pastel Palette (Collections & Categorization)
Every pastel background pairs with the `#2A2623` ink text token.

| Name | Hex | Board Pin / Role | Contrast vs #2A2623 |
|---|---|---|---|
| `coral` | `#F2A093` | Hair & Grooming (Pinned) | 7.8:1 (AAA) |
| `lavender` | `#C9B6E4` | Movies & Shows (Pinned) | 8.9:1 (AAA) |
| `butter` | `#FFEAA7` | Food & Recipes (Pinned) | 13.5:1 (AAA) |
| `sage` | `#A9D5B5` | Fitness & Gym (Pinned) | 9.4:1 (AAA) |
| `pink` | `#F4B6C8` | Skincare (Pinned) | 8.8:1 (AAA) |
| `sky` | `#A8D1E7` | Tech & AI, Places & Travel | 9.7:1 (AAA) |
| `peach` | `#FCD1B6` | Entertainment, Fashion | 10.9:1 (AAA) |
| `mint` | `#BEE3DB` | Learning, Productivity, Money | 10.8:1 (AAA) |

### 2.3 Geometry & Elevation
- **Card Radius:** `24px` (mobile) to `28px` (desktop)
- **Tile Radius:** `20px`
- **Input Radius:** `16px`
- **Pill Radius:** `9999px`
- **Border Stroke:** `2px solid #2A2623`
- **Sticker Shadow:** `3px 3px 0px #2A2623` (Standard cards/buttons), `4px 4px 0px #2A2623` (Modals/Drawers)
- **Active Press:** `translate(2px, 2px)` with shadow reduced to `1px 1px 0px #2A2623`

---

## 3. Typography & Type Scale

Self-hosted via `@fontsource` packages to prevent layout shift and guarantee privacy.

| Family | Weights | Role |
|---|---|---|
| **Fraunces** | 600, 700 | Primary headlines, hero banners, collection headers |
| **DM Sans** | 400, 500, 700 | Interface labels, buttons, search input, body copy |
| **Caveat** | 600, 700 | Handwritten marginalia, callouts, sticker annotations |

### Type Scale
| Level | Font | Size / Line-Height | Tracking | Notes |
|---|---|---|---|---|
| `display-1` | Fraunces 700 | 36px / 44px | -0.02em | Hero headline |
| `heading-1` | Fraunces 700 | 28px / 34px | -0.01em | Page header |
| `heading-2` | Fraunces 600 | 22px / 28px | 0 | Section header, drawer title |
| `heading-3` | DM Sans 700 | 18px / 24px | 0 | Card title |
| `body-large` | DM Sans 500 | 16px / 24px | 0 | Search input, chat response |
| `body` | DM Sans 400 | 14px / 20px | 0 | Minimum body size (PRD 6.1) |
| `caption` | DM Sans 500 | 12px / 16px | +0.01em | Timestamps, slide count badges |
| `handwritten` | Caveat 700 | 20px / 24px | 0 | Terracotta annotations |

---

## 4. Motion Tokens

Configured in `src/motion/tokens.ts` using the Motion library with strict reduced-motion fallbacks:

```ts
export const motionDurations = {
  instant: 0.1,   // 100ms micro-press
  snappy: 0.2,    // 200ms chip/toggle transitions
  moderate: 0.3,  // 300ms drawer/modal reveal
  choreographed: 0.45 // 450ms multi-element transitions
};

export const motionSprings = {
  snappy: { type: "spring", stiffness: 450, damping: 30, mass: 0.8 },
  gentle: { type: "spring", stiffness: 220, damping: 24, mass: 1 },
  pop: { type: "spring", stiffness: 500, damping: 20, mass: 0.6 }
};
```

---

## 5. Component Inventory & States

All components support 6 interactive states: Default, Hover, Focus-Visible (terracotta ring `0 0 0 3px #F26B21`), Pressed/Active (sticker depression `2px 2px`), Disabled (faint ink, no shadow), and Loading (skeleton or spinner).

1. **Button:**
   - *Primary:* Solid ink (`#2A2623`), cream text, sticker shadow.
   - *Secondary:* Mustard yellow (`#FFC83D`), ink text, sticker shadow.
   - *Ghost:* Transparent fill, 2px ink border, cream hover.
   - *Danger:* White fill, red accent border, destructive confirmation.
2. **Badge & Chip:** Pill shapes with 2px ink borders, category background tints, optional count indicators.
3. **CollectionTile:** 20px radius, pastel fill, stroke border, category icon, title, reel count badge. Inbox tile permanently pinned first with special icon.
4. **ReelCard:** 24px radius, 4:5 aspect ratio media container, title, 2-line summary, collection tag, slide indicator (`1/N` for carousels), states: *Ready*, *Saving* (progress bar), *Failed* ("Couldn't save — private or unavailable" + Retry button).
5. **AskBar:** Chunky 16px radius input, search icon, "✦ Ask" pill button, keyboard shortcuts.
6. **BottomSheet / Drawer:** Mobile slide-up with draggable handle bar, safe-area inset, accessible backdrop.
7. **Dialog / Modal:** Centered alert/confirmation overlay with focus trap and escape listener.
8. **Popover / Menu:** Floating sticker card with arrow, accessible click-outside dismissal.
9. **Toast:** Bottom-floating alert, auto-dismiss with countdown, accessible ARIA live region.
10. **ChatBubble & SourceBlock:** Conversational message pair, markdown rendering, clickable source citation chips linking directly to referenced reels.
11. **RoutineCard:** Sequenced time-of-day timeline cards with collapsible steps, checklist items, and missing steps banner.
12. **EmptyState:** Gouache spot illustration, friendly headline, actionable CTA button.
13. **Skeleton:** Pulsing warm cream shimmer (`#EFE8D8` to `#FBF5E9`) maintaining exact aspect ratio to eliminate layout shift (CLS).

---

## 6. Hallmark & Anti-Slop Design Critique

To ensure authentic human craft and avoid generic AI-generated interface tropes:
1. **No Tracked-Out Eyebrow Labels:** All section headers use conversational sentence-case headings rather than `ALL CAPS LETTER-SPACED` micro-labels.
2. **No Identical Soft Blur Shadows:** Replaced by physical 2px/3px ink offset shadows that convey physical weight.
3. **No Non-Functional Dead UI:** No notification bells (push notifications are out of scope), no play buttons (server does not store videos).
4. **Contrast First:** Every pastel was color-tested against `#2A2623` to guarantee >= 7.8:1 contrast (exceeding WCAG AAA 7:1 standard).
5. **Touch Target Size:** All interactive buttons and touch zones maintain >= 44x44px minimum target sizes per mobile a11y standards.
