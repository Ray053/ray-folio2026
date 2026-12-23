import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { WorkPage, type WorkItem } from '@/components/sections/WorkPage'
import { getProjects } from '@/lib/payload'

// Served from the cache and refreshed at most once a minute; CMS edits also
// clear it right away (payload/hooks/revalidateSite.ts).
export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'workPage' })
  return { title: `${t('heading')} — Ray` }
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const cms = await getProjects(locale)
  const projects: WorkItem[] = cms.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    tags: p.tags,
    year: p.year,
    coverColor: p.coverColor,
    coverSrc: p.coverSrc || undefined,
    videoSrc: p.videoSrc || undefined,
    orientation: p.orientation,
    liveUrl: p.liveUrl || undefined,
  }))
  return <WorkPage projects={projects} />
}
