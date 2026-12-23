import type { GlobalConfig } from 'payload'
import { revalidateSite } from '../hooks/revalidateSite'

export const SiteInfo: GlobalConfig = {
  slug: 'site-info',
  access: { read: () => true },
  hooks: { afterChange: [() => revalidateSite()] },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'bio',
      type: 'richText',
      localized: true,
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'github',
      type: 'text',
    },
    {
      name: 'linkedin',
      type: 'text',
    },
    {
      name: 'cvFile',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
