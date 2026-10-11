# Relore Web App - Assets Inventory (PRD Section 6.6)

This document catalogs every visual asset, icon, and illustration created for Relore Web, documenting generation method, dimensions, format, and license status.

## 1. Brand & Favicon Set

| Asset | Path | Dimensions / Format | Creation Method | License |
|---|---|---|---|---|
| Master Icon | `public/cozy-folder-icon.png` | 944x944 RGBA PNG | Hand-drawn Cozy Curated Folder with cards (hair, travel, coffee, gym), ink squircle frame, transparent outer corner crop | Proprietary / MIT |
| Favicon SVG | `public/favicon.svg` | Vector (64x64 viewBox) | Modern SVG with embedded high-resolution brand folder icon data URL | Proprietary / MIT |
| Favicon Multi-ICO | `public/favicon.ico` | 16x16, 32x32, 48x48 Multi-ICO | Multi-resolution Windows & standard browser favicon | Proprietary / MIT |
| Favicon 48/32/16 | `public/favicon-{48,32,16}x{48,32,16}.png` | PNG | Crisp Lanczos-resampled favicons for tabs and bookmark bars | Proprietary / MIT |
| Apple Touch Icon | `public/apple-touch-icon.png` | 180x180 RGB PNG | Framed Cozy Folder on solid cream background (#FAF7EE) tailored for iOS squircle masking | Proprietary / MIT |
| PWA Icon 192 | `public/pwa-192.png` | 192x192 RGBA PNG | Lanczos-resampled squircle folder icon with transparent outer corners for app launcher | Proprietary / MIT |
| PWA Icon 512 | `public/pwa-512.png` | 512x512 RGBA PNG | 512x512 squircle folder icon with transparent outer corners for splash & high-DPI desktop | Proprietary / MIT |
| PWA Maskable 512 | `public/maskable-512.png` | 512x512 RGB PNG | Sized to 334px safe zone inside solid cream background (#FAF7EE) meeting W3C 80% circle safe zone for Android adaptive icons | Proprietary / MIT |
| OpenGraph Card | `public/og-image.png` | 1200x630 PNG | Headless Chromium render featuring Fraunces serif wordmark, tagline, and pastel collection badges | Proprietary / MIT |
| Wordmark Component | `src/components/ui/Wordmark.tsx` | React Component | Fraunces serif `relore` with terracotta sparkle `✦` | Proprietary / MIT |

---

## 2. Category Icon Set (15 System Categories + Inbox)
Consistent 2px rounded stroke (`#2A2623` / `currentColor`), 24x24 viewBox, hand-crafted SVG vectors.

| Category Key | SVG File Path | Component Mapping | Visual Metaphor |
|---|---|---|---|
| `inbox` | `src/assets/categories/inbox.svg` | `CategoryIcon` | Open envelope with incoming card |
| `hair_grooming` | `src/assets/categories/hair_grooming.svg` | `CategoryIcon` | Barber comb and styling shears |
| `skincare` | `src/assets/categories/skincare.svg` | `CategoryIcon` | Dropper bottle with serum droplet |
| `fashion_style` | `src/assets/categories/fashion_style.svg` | `CategoryIcon` | Coat hanger with garment outline |
| `fitness_gym` | `src/assets/categories/fitness_gym.svg` | `CategoryIcon` | Weighted barbell with grip collars |
| `food_recipes` | `src/assets/categories/food_recipes.svg` | `CategoryIcon` | Cooking bowl with steam & utensils |
| `health_supplements` | `src/assets/categories/health_supplements.svg` | `CategoryIcon` | Medical capsule with split dosage line |
| `movies_shows` | `src/assets/categories/movies_shows.svg` | `CategoryIcon` | Film clapperboard with play triangle |
| `music` | `src/assets/categories/music.svg` | `CategoryIcon` | Musical beam notes with sound waves |
| `entertainment` | `src/assets/categories/entertainment.svg` | `CategoryIcon` | Popcorn tub with theatre marquee |
| `places_travel` | `src/assets/categories/places_travel.svg` | `CategoryIcon` | Map pin locator with destination circle |
| `tech_ai` | `src/assets/categories/tech_ai.svg` | `CategoryIcon` | Microchip processor with neural sparkles |
| `design_creative` | `src/assets/categories/design_creative.svg` | `CategoryIcon` | Artist paint palette with thumb hole |
| `money_business` | `src/assets/categories/money_business.svg` | `CategoryIcon` | Banknote with security seal and coin marks |
| `learning_productivity` | `src/assets/categories/learning_productivity.svg` | `CategoryIcon` | Open book with notebook lines |
| `other` | `src/assets/categories/other.svg` | `CategoryIcon` | Bento grid organization tiles |

---

## 3. Spot Illustrations (Gouache Line Art)
Vector SVGs with warm cream (#FBF5E9), 2px ink stroke (#2A2623), and brand pastel fills.

| Illustration Key | Path | Role / Trigger | Visual Description |
|---|---|---|---|
| `connect_step` | `src/assets/illustrations/connect_step.svg` | Onboarding Step 2 | Smartphone with Instagram DM message bubble and `@relore.ai` check |
| `empty_home` | `src/assets/illustrations/empty_home.svg` | First-run Home | Cozy layered card tray with floating sparkle marks |
| `no_results` | `src/assets/illustrations/no_results.svg` | Zero Search Results | Bookshelf with magnifying glass investigating between cards |
| `empty_inbox` | `src/assets/illustrations/empty_inbox.svg` | Pinned Inbox Clean | Open envelope with checkmark: "All caught up" |
| `offline` | `src/assets/illustrations/offline.svg` | Network Offline Banner | Puffy cloud with gentle disconnected lightning pulse |
| `error_404` | `src/assets/illustrations/error_404.svg` | 404 Not Found Page | Whimsical compass with needle askew and Fraunces numerals |
| `error_generic` | `src/assets/illustrations/error_generic.svg` | Error Boundary | Tipped sticker card with retry curl arrow |
| `welcome_hero` | `src/assets/hero.png` | Welcome Hero | Person on sofa relaxing with floating saved reels |

### License Compliance
All icons, SVGs, and raster assets are hand-built or generated autonomously for this project. Zero stock photos, zero third-party copyrighted artwork.
