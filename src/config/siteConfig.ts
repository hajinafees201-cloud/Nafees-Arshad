/**
 * Centralized feature flags controlling active export divisions.
 * Non-salt components and datasets remain preserved in the repository so they
 * can be re-enabled anytime by flipping the corresponding flag to `true`.
 */
export const ENABLE_SURGICAL = false;
export const ENABLE_VEGETABLES = false;
export const ENABLE_OTHER_NON_SALT = false;

export const SITE_CONFIG = {
  ENABLE_SURGICAL,
  ENABLE_VEGETABLES,
  ENABLE_OTHER_NON_SALT,
  isSaltOnlyMode: !ENABLE_SURGICAL && !ENABLE_VEGETABLES && !ENABLE_OTHER_NON_SALT,
  defaultCategorySlug: 'himalayan-pink-salt',
} as const;

export function isCategorySlugEnabled(slug: string): boolean {
  if (slug === 'himalayan-pink-salt') return true;
  if (slug === 'surgical-instruments' || slug === 'surgical-dental-instruments') {
    return ENABLE_SURGICAL;
  }
  if (slug === 'fresh-vegetables' || slug === 'vegetables') {
    return ENABLE_VEGETABLES;
  }
  return ENABLE_OTHER_NON_SALT;
}
