import { describe, it, expect } from 'vitest';
import { validateInstagramUrl } from './urlValidator';

describe('validateInstagramUrl', () => {
  it('accepts standard reel URLs and normalizes them', () => {
    const res = validateInstagramUrl('https://www.instagram.com/reel/Dde9g8LzyHg/');
    expect(res.valid).toBe(true);
    expect(res.canonicalUrl).toBe('https://www.instagram.com/reel/Dde9g8LzyHg/');
    expect(res.shortcode).toBe('Dde9g8LzyHg');
  });

  it('strips tracking parameters like igsh and utm_source', () => {
    const res = validateInstagramUrl(
      'https://www.instagram.com/reel/C-xyz123/?igsh=MWx1Y2d3&utm_source=ig_web_copy_link'
    );
    expect(res.valid).toBe(true);
    expect(res.canonicalUrl).toBe('https://www.instagram.com/reel/C-xyz123/');
    expect(res.shortcode).toBe('C-xyz123');
  });

  it('handles URLs without protocol or www prefix', () => {
    const res = validateInstagramUrl('instagram.com/reel/abc_123-XYZ');
    expect(res.valid).toBe(true);
    expect(res.canonicalUrl).toBe('https://www.instagram.com/reel/abc_123-XYZ/');
    expect(res.shortcode).toBe('abc_123-XYZ');
  });

  it('supports Instagram post URLs (/p/)', () => {
    const res = validateInstagramUrl('https://instagram.com/p/PostShortcode99/');
    expect(res.valid).toBe(true);
    expect(res.canonicalUrl).toBe('https://www.instagram.com/p/PostShortcode99/');
    expect(res.shortcode).toBe('PostShortcode99');
  });

  it('supports Instagram share URLs (/share/reel/)', () => {
    const res = validateInstagramUrl('https://www.instagram.com/share/reel/SharedCode123/');
    expect(res.valid).toBe(true);
    expect(res.canonicalUrl).toBe('https://www.instagram.com/reel/SharedCode123/');
    expect(res.shortcode).toBe('SharedCode123');
  });

  it('rejects invalid or non-Instagram domains', () => {
    const res = validateInstagramUrl('https://www.tiktok.com/@creator/video/123456');
    expect(res.valid).toBe(false);
    expect(res.error).toContain("doesn't look like an Instagram link");
  });

  it('rejects profile or non-reel Instagram links', () => {
    const res = validateInstagramUrl('https://www.instagram.com/relore.ai/');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('profile or explore link');
  });

  it('rejects empty or whitespace strings', () => {
    expect(validateInstagramUrl('').valid).toBe(false);
    expect(validateInstagramUrl('   ').valid).toBe(false);
  });
});
