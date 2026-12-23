import type { CollectionConfig } from 'payload'
import { revalidateSiteHooks } from '../hooks/revalidateSite'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  hooks: revalidateSiteHooks,
  upload: {
    staticDir: 'media',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
    },
  ],
}
