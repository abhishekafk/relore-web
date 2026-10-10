import { describe, it, expect } from 'vitest';
import {
  getCollectionColor,
  SYSTEM_COLLECTION_COLORS,
  PASTEL_PALETTE,
} from './collectionColors';

describe('Deterministic Collection Color Assignment (PRD 6.4)', () => {
  it('pins exact colors for core categories from the design board', () => {
    expect(getCollectionColor({ system_key: 'hair_grooming' }).bg).toBe('#F2A093'); // coral
    expect(getCollectionColor({ system_key: 'movies_shows' }).bg).toBe('#C9B6E4'); // lavender
    expect(getCollectionColor({ system_key: 'food_recipes' }).bg).toBe('#FFEAA7'); // butter
    expect(getCollectionColor({ system_key: 'fitness_gym' }).bg).toBe('#A9D5B5'); // sage
    expect(getCollectionColor({ system_key: 'skincare' }).bg).toBe('#F4B6C8'); // pink
  });

  it('provides a color for all 15 system categories', () => {
    const keys = Object.keys(SYSTEM_COLLECTION_COLORS);
    expect(keys.length).toBeGreaterThanOrEqual(15);
    for (const key of keys) {
      const theme = getCollectionColor({ system_key: key });
      expect(theme).toBeDefined();
      expect(theme.bg).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(theme.ink).toBe('#2A2623');
    }
  });

  it('deterministically hashes custom collection IDs to the same color permanently', () => {
    const customId1 = 'c0a80101-0000-4000-8000-000000000001';
    const customId2 = 'c0a80101-0000-4000-8000-000000000002';

    const color1A = getCollectionColor({ id: customId1, name: 'Books to Read' });
    const color1B = getCollectionColor({ id: customId1, name: 'Books to Read' });
    expect(color1A).toEqual(color1B);

    const color2A = getCollectionColor({ id: customId2, name: 'Travel Destinations' });
    const color2B = getCollectionColor({ id: customId2, name: 'Travel Destinations' });
    expect(color2A).toEqual(color2B);
  });

  it('guarantees text ink color is always #2A2623 on all palette colors', () => {
    for (const color of PASTEL_PALETTE) {
      expect(color.ink).toBe('#2A2623');
      expect(color.border).toBe('#2A2623');
    }
  });
});
