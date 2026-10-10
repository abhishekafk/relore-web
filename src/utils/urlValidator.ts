export interface ValidationResult {
  valid: boolean;
  canonicalUrl?: string;
  shortcode?: string;
  error?: string;
}

const INSTAGRAM_REGEX = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:reel|p|share(?:\/reel)?)\/([A-Za-z0-9_-]+)/i;

/**
 * Validates and normalizes Instagram reel and post URLs.
 * Strips tracking parameters (igsh, utm_*) and normalizes to a canonical HTTPS URL.
 */
export function validateInstagramUrl(rawUrl: string): ValidationResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, error: 'Please enter a link.' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a link.' };
  }

  // Attempt to parse shortcode
  const match = trimmed.match(INSTAGRAM_REGEX);
  if (!match || !match[1]) {
    // Check if it's an Instagram link but not a reel/post
    if (trimmed.includes('instagram.com/')) {
      return {
        valid: false,
        error: 'That looks like an Instagram profile or explore link. Please paste a reel or post link.',
      };
    }
    return {
      valid: false,
      error: "That doesn't look like an Instagram link. Paste a reel or post URL.",
    };
  }

  const shortcode = match[1];
  // Determine if it was /p/ or /reel/ (default to /reel/)
  const isPost = /(?:^|\/)p\//i.test(trimmed);
  const type = isPost ? 'p' : 'reel';
  const canonicalUrl = `https://www.instagram.com/${type}/${shortcode}/`;

  return {
    valid: true,
    canonicalUrl,
    shortcode,
  };
}
