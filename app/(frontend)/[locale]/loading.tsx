/**
 * Shown the instant a route starts loading, while the server renders the next
 * page — an indeterminate accent bar across the top and a mono "// LOADING"
 * label, in the same voice as the site's other "//" labels. Transparent, so
 * the background grid stays visible.
 */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" style={{ minHeight: '100vh' }}>
      <div className="route-loading-bar" aria-hidden />
      <p
        style={{
          position: 'fixed', zIndex: 60,
          left: 'clamp(16px, 3vw, 32px)', bottom: 'clamp(16px, 3vw, 32px)',
          margin: 0,
          fontFamily: 'var(--font-mono)', fontSize: '12px',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'var(--color-text-secondary)',
        }}
      >
        {'// Loading'}
      </p>
    </div>
  )
}
