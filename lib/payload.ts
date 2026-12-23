import { getPayload } from 'payload'
import config from '@payload-config'
import { getPlaceholderProjectBySlug } from './placeholderProjects'

/* eslint-disable @typescript-eslint/no-explicit-any */

type Upload = { url?: string | null } | string | number | null | undefined
export const urlOf = (u: Upload): string =>
  u && typeof u === 'object' && 'url' in u && u.url ? u.url : ''

/** Flatten a Lexical richText value into plain text. Also accepts a plain
 *  string as-is, since some fields were seeded with raw text instead of a
 *  proper Lexical document. */
export function lexicalToText(data: any): string {
  if (typeof data === 'string') return data.trim()
  if (!data || typeof data !== 'object' || !data.root?.children) return ''
  const walk = (nodes: any[]): string =>
    nodes
      .map((n) => (typeof n.text === 'string' ? n.text : n.children ? walk(n.children) : ''))
      .join('')
  return data.root.children
    .map((c: any) => walk(c.children ?? []))
    .filter(Boolean)
    .join('\n')
    .trim()
}

const COLORS = ['#0033FF', '#001A80', '#3D6BFF', '#8AA5FF', '#00C2FF', '#DCE4FF']

export type CMSProject = {
  id: string
  slug: string
  title: string
  description: string
  tags: string[]
  year: number
  coverColor: string
  coverSrc: string
  videoSrc: string
  /** Shape of the cover media — drives the /work bento card's grid span so
   *  it matches the media instead of stretching/cropping it. */
  orientation: 'landscape' | 'portrait' | 'square'
  liveUrl: string
  role?: string
  duration?: string
  outcome?: string
  caseStudy?: string[]
  /** Extra project images (Behance/Webflow-style), managed in the CMS
   * independently of the single Cover Image. */
  gallery?: { src: string; caption?: string }[]
}

/** Splits a plain-text textarea field into paragraphs on blank lines. */
function toParagraphs(text: unknown): string[] | undefined {
  if (typeof text !== 'string' || !text.trim()) return undefined
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return paras.length ? paras : undefined
}

// Compressed H.264 copies served straight from /public (Vercel CDN). They win
// over the CMS upload, skipping the multi-MB originals and the /api/media proxy.
// To use a new CMS video for one of these projects, remove its entry here.
const VIDEO_OVERRIDES: Record<string, string> = {
  TourTaichung2023: '/taichung.mp4',
  '3D-chuanghua': '/chuanghua.mp4',
}

function mapProject(d: any, i = 0): CMSProject {
  const fallback = getPlaceholderProjectBySlug(d.slug)
  return {
    id: String(d.id),
    slug: typeof d.slug === 'string' && d.slug ? d.slug : String(d.id),
    title: typeof d.title === 'string' ? d.title : 'Untitled',
    description: lexicalToText(d.description),
    tags: Array.isArray(d.tags) ? d.tags.map((t: any) => t?.tag).filter(Boolean) : [],
    year: typeof d.year === 'number' ? d.year : new Date().getFullYear(),
    coverColor: COLORS[i % COLORS.length],
    coverSrc: urlOf(d.coverImage) || fallback?.coverSrc || '',
    videoSrc: VIDEO_OVERRIDES[d.slug] || urlOf(d.video) || fallback?.videoSrc || '',
    orientation: d.orientation === 'portrait' || d.orientation === 'square'
      ? d.orientation
      : fallback?.orientation ?? 'landscape',
    liveUrl: typeof d.liveUrl === 'string' ? d.liveUrl : '',
    role: typeof d.role === 'string' && d.role ? d.role : undefined,
    duration: typeof d.duration === 'string' && d.duration ? d.duration : undefined,
    outcome: typeof d.outcome === 'string' && d.outcome ? d.outcome : undefined,
    caseStudy: toParagraphs(d.caseStudy),
    gallery: Array.isArray(d.gallery)
      ? d.gallery
          .map((g: any) => ({ src: urlOf(g?.image), caption: typeof g?.caption === 'string' ? g.caption : undefined }))
          .filter((g: { src: string }) => g.src)
      : undefined,
  }
}

export async function getProjects(locale: string, opts?: { featured?: boolean }): Promise<CMSProject[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'projects' as any,
      depth: 1,
      limit: 50,
      sort: 'order',
      locale: locale as any,
      ...(opts?.featured ? { where: { featured: { equals: true } } } : {}),
    })
    return docs.map((d, i) => mapProject(d, i))
  } catch (e) {
    console.error('getProjects failed:', e)
    return []
  }
}

export async function getProjectBySlug(slug: string, locale: string): Promise<CMSProject | null> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'projects' as any,
      depth: 1,
      limit: 1,
      locale: locale as any,
      where: { slug: { equals: slug } },
    })
    return docs[0] ? mapProject(docs[0]) : null
  } catch (e) {
    console.error('getProjectBySlug failed:', e)
    return null
  }
}

export async function getProjectSlugs(): Promise<string[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'projects' as any, depth: 0, limit: 100 })
    return docs.map((d: any) => d.slug).filter(Boolean)
  } catch {
    return []
  }
}

export type CMSSiteInfo = {
  name: string
  bio: string
  photoSrc: string
  email: string
  github: string
  linkedin: string
  cvSrc: string
}

export type DanceVideo = {
  id: string
  title: string
  year: number
  location?: string
  videoSrc?: string
  thumbnailSrc?: string
}

export async function getDanceVideos(locale: string): Promise<DanceVideo[]> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'dance-videos' as any,
      depth: 1,
      limit: 24,
      sort: 'order',
      locale: locale as any,
    })
    return docs.map((d: any) => ({
      id: String(d.id),
      title: typeof d.title === 'string' ? d.title : '',
      year: typeof d.year === 'number' ? d.year : new Date().getFullYear(),
      location: typeof d.location === 'string' ? d.location : '',
      videoSrc: urlOf(d.video),
      thumbnailSrc: urlOf(d.thumbnail),
    }))
  } catch (e) {
    console.error('getDanceVideos failed:', e)
    return []
  }
}

export async function getSiteInfo(locale: string): Promise<CMSSiteInfo | null> {
  try {
    const payload = await getPayload({ config })
    const g: any = await payload.findGlobal({ slug: 'site-info' as any, depth: 1, locale: locale as any })
    return {
      name: typeof g.name === 'string' ? g.name : '',
      bio: lexicalToText(g.bio),
      photoSrc: urlOf(g.photo),
      email: typeof g.email === 'string' ? g.email : '',
      github: typeof g.github === 'string' ? g.github : '',
      linkedin: typeof g.linkedin === 'string' ? g.linkedin : '',
      cvSrc: urlOf(g.cvFile),
    }
  } catch (e) {
    console.error('getSiteInfo failed:', e)
    return null
  }
}
