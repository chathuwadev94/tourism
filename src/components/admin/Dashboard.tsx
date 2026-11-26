import type { AdminViewServerProps, Payload } from 'payload'

type Item = { label: string; href: string; icon: string; meta: string; badge?: string }

/**
 * Directus-style content dashboard shown at the top of /admin:
 * one card per area, with live counts and "needs attention" badges.
 */
export async function Dashboard(props: AdminViewServerProps) {
  const payload: Payload = props.initPageResult.req.payload
  const user = props.initPageResult.req.user as { name?: string | null; email?: string } | null
  const now = new Date().toISOString()
  const count = async (collection: Parameters<Payload['count']>[0]['collection'], where?: Parameters<Payload['count']>[0]['where']) =>
    (await payload.count({ collection, where })).totalDocs

  const [pages, drafts, tours, destinations, offers, media, newEnquiries, pendingReviews] = await Promise.all([
    count('pages'),
    count('pages', { _status: { equals: 'draft' } }),
    count('tours'),
    count('destinations'),
    count('offers', {
      and: [{ active: { equals: true } }, { or: [{ validUntil: { exists: false } }, { validUntil: { greater_than_equal: now } }] }],
    }),
    count('media'),
    count('enquiries', { status: { equals: 'new' } }),
    count('reviews', { status: { equals: 'pending' } }),
  ])

  const content: Item[] = [
    { label: 'Pages', href: '/admin/collections/pages', icon: '▤', meta: `${pages} pages${drafts ? ` · ${drafts} draft` : ''}` },
    { label: 'Tours', href: '/admin/collections/tours', icon: '✈', meta: `${tours} tours` },
    { label: 'Offers', href: '/admin/collections/offers', icon: '%', meta: `${offers} active` },
    { label: 'Destinations', href: '/admin/collections/destinations', icon: '⌖', meta: `${destinations} places` },
    { label: 'Media library', href: '/admin/collections/media', icon: '▣', meta: `${media} files` },
  ]
  const customers: Item[] = [
    {
      label: 'Enquiries',
      href: '/admin/collections/enquiries?where[status][equals]=new',
      icon: '✉',
      meta: 'Booking & trip requests',
      badge: newEnquiries ? `${newEnquiries} new` : undefined,
    },
    {
      label: 'Reviews',
      href: '/admin/collections/reviews?where[status][equals]=pending',
      icon: '★',
      meta: 'Approve before publishing',
      badge: pendingReviews ? `${pendingReviews} pending` : undefined,
    },
    { label: 'View website', href: '/', icon: '↗', meta: 'Open the live site' },
  ]

  const Card = ({ item }: { item: Item }) => (
    <a className="lt-dashboard__card" href={item.href} target={item.href === '/' ? '_blank' : undefined} rel="noreferrer">
      <span className="lt-dashboard__icon" aria-hidden>
        {item.icon}
      </span>
      <span>
        <span className="lt-dashboard__name">
          {item.label}
          {item.badge && <span className="lt-dashboard__badge">{item.badge}</span>}
        </span>
        <span className="lt-dashboard__meta" style={{ display: 'block' }}>
          {item.meta}
        </span>
      </span>
    </a>
  )

  return (
    <section className="lt-dashboard gutter--left gutter--right">
      <h1 className="lt-dashboard__title">Welcome{user?.name ? `, ${user.name}` : ''}</h1>
      <p className="lt-dashboard__subtitle">Manage your website pages, tours and offers.</p>
      <p className="lt-dashboard__section">Content</p>
      <div className="lt-dashboard__grid">
        {content.map((item) => (
          <Card key={item.label} item={item} />
        ))}
      </div>
      <p className="lt-dashboard__section">Customers</p>
      <div className="lt-dashboard__grid">
        {customers.map((item) => (
          <Card key={item.label} item={item} />
        ))}
      </div>
    </section>
  )
}
