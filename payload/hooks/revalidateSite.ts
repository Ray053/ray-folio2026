import { revalidatePath } from 'next/cache'

/**
 * Clears the cached frontend pages after a CMS edit, so changes show up on
 * the next visit instead of waiting out the pages' 60s revalidate window.
 * Outside a Next.js request — e.g. the scripts/ run with tsx — there is no
 * cache to clear and revalidatePath throws, so that case is a no-op.
 */
export function revalidateSite() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside Next.js; nothing to revalidate.
  }
}

export const revalidateSiteHooks = {
  afterChange: [() => revalidateSite()],
  afterDelete: [() => revalidateSite()],
}
