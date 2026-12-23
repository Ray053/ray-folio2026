import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { AboutSection } from '@/components/sections/AboutSection'
import { getSiteInfo } from '@/lib/payload'

// Served from the cache and refreshed at most once a minute; CMS edits also
// clear it right away (payload/hooks/revalidateSite.ts).
export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })
  return { title: `${t('eyebrow')} — Ray` }
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const site = await getSiteInfo(locale)

  return (
    <AboutSection
      info={site ? {
        name: site.name,
        bio: site.bio,
        photoSrc: site.photoSrc,
        email: site.email,
        github: site.github,
        linkedin: site.linkedin,
        cvSrc: site.cvSrc,
      } : undefined}
    />
  )
}
