/**
 * Updates the contact email on the site-info global (shown on the About page).
 * Run with:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/set-contact-email.ts
 */
import { getPayload } from 'payload'
import config from '../payload.config'

const EMAIL = 'rayuxuitaiwan@gmail.com'

async function run() {
  const payload = await getPayload({ config })

  const before: any = await payload.findGlobal({ slug: 'site-info' as any, depth: 0 })
  console.log('Current email:', before.email || '(empty)')

  await payload.updateGlobal({
    slug: 'site-info' as any,
    data: { email: EMAIL },
  })

  const after: any = await payload.findGlobal({ slug: 'site-info' as any, depth: 0 })
  console.log('Updated email:', after.email)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
