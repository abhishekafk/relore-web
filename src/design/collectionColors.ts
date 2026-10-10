export interface CollectionColorTheme {
  name: string;
  bg: string;
  ink: string;
  border: string;
}

export const PASTEL_PALETTE: CollectionColorTheme[] = [
  { name: 'sage', bg: '#A9D5B5', ink: '#2A2623', border: '#2A2623' },
  { name: 'coral', bg: '#F2A093', ink: '#2A2623', border: '#2A2623' },
  { name: 'lavender', bg: '#C9B6E4', ink: '#2A2623', border: '#2A2623' },
  { name: 'sky', bg: '#A8D1E7', ink: '#2A2623', border: '#2A2623' },
  { name: 'pink', bg: '#F4B6C8', ink: '#2A2623', border: '#2A2623' },
  { name: 'peach', bg: '#F9C8A0', ink: '#2A2623', border: '#2A2623' },
  { name: 'butter', bg: '#FFEAA7', ink: '#2A2623', border: '#2A2623' },
  { name: 'mint', bg: '#A8E6CF', ink: '#2A2623', border: '#2A2623' },
];

export const SYSTEM_COLLECTION_COLORS: Record<string, CollectionColorTheme> = {
  // Pinned from design board
  hair_grooming: { name: 'coral', bg: '#F2A093', ink: '#2A2623', border: '#2A2623' },
  movies_shows: { name: 'lavender', bg: '#C9B6E4', ink: '#2A2623', border: '#2A2623' },
  food_recipes: { name: 'butter', bg: '#FFEAA7', ink: '#2A2623', border: '#2A2623' },
  fitness_gym: { name: 'sage', bg: '#A9D5B5', ink: '#2A2623', border: '#2A2623' },
  skincare: { name: 'pink', bg: '#F4B6C8', ink: '#2A2623', border: '#2A2623' },

  // Harmonized category mappings
  fashion_style: { name: 'peach', bg: '#F9C8A0', ink: '#2A2623', border: '#2A2623' },
  health_supplements: { name: 'mint', bg: '#A8E6CF', ink: '#2A2623', border: '#2A2623' },
  music: { name: 'sky', bg: '#A8D1E7', ink: '#2A2623', border: '#2A2623' },
  entertainment: { name: 'coral', bg: '#F2A093', ink: '#2A2623', border: '#2A2623' },
  places_travel: { name: 'sky', bg: '#A8D1E7', ink: '#2A2623', border: '#2A2623' },
  tech_ai: { name: 'lavender', bg: '#C9B6E4', ink: '#2A2623', border: '#2A2623' },
  design_creative: { name: 'peach', bg: '#F9C8A0', ink: '#2A2623', border: '#2A2623' },
  money_business: { name: 'sage', bg: '#A9D5B5', ink: '#2A2623', border: '#2A2623' },
  learning_productivity: { name: 'mint', bg: '#A8E6CF', ink: '#2A2623', border: '#2A2623' },
  other: { name: 'butter', bg: '#FFEAA7', ink: '#2A2623', border: '#2A2623' },

  // Special system collection (inbox)
  inbox: { name: 'canvas', bg: '#EFE7D8', ink: '#2A2623', border: '#2A2623' },
};

/**
 * Deterministic hash function for assigning colors to topic and intent collections.
 * Produces identical color assignment for any given ID forever.
 */
function hashStringToPaletteIndex(str: string, paletteLength: number): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash) % paletteLength;
}

/**
 * Resolves color theme for a collection.
 * - System collections lookup from the fixed map.
 * - Custom intent/topic collections deterministically hash their ID.
 */
export function getCollectionColor(
  collectionOrName?: string | { id?: string; system_key?: string | null; name?: string },
  id?: string
): CollectionColorTheme {
  if (typeof collectionOrName === 'string') {
    const normalizedKey = collectionOrName.toLowerCase().replace(/\s*&\s*|\s+/g, '_');
    if (SYSTEM_COLLECTION_COLORS[normalizedKey]) {
      return SYSTEM_COLLECTION_COLORS[normalizedKey];
    }
    const keyToHash = id || collectionOrName || 'default';
    const index = hashStringToPaletteIndex(keyToHash, PASTEL_PALETTE.length);
    return PASTEL_PALETTE[index];
  }

  if (collectionOrName?.system_key && SYSTEM_COLLECTION_COLORS[collectionOrName.system_key]) {
    return SYSTEM_COLLECTION_COLORS[collectionOrName.system_key];
  }

  const keyToHash = collectionOrName?.id || collectionOrName?.name || 'default';
  const index = hashStringToPaletteIndex(keyToHash, PASTEL_PALETTE.length);
  return PASTEL_PALETTE[index];
}

export function getCollectionBgColor(
  collectionOrName?: string | { id?: string; system_key?: string | null; name?: string },
  id?: string
): string {
  return getCollectionColor(collectionOrName, id).bg;
}
