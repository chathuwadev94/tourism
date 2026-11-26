import type { Locale } from '@/i18n/config'
import type { PublicReview } from '@/lib/data'
import type { Media, SiteSetting, Tour } from '@/payload-types'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { absoluteUrl, populated, populatedList } from '@/lib/utils'

import { localizedUrl } from './metadata'

/**
 * schema.org structured data builders (rendered with <JsonLd />).
 * Validate with https://search.google.com/test/rich-results after deploying.
 */

const imageUrl = (media: Media | null | undefined) =>
  media?.url ? absoluteUrl(media.sizes?.og?.url || media.url, SITE_URL) : undefined

export function organizationJsonLd(settings: SiteSetting | null) {
  const social = settings?.social
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': `${SITE_URL}/#organization`,
    name: settings?.siteName || SITE_NAME,
    url: SITE_URL,
    email: settings?.email || undefined,
    telephone: settings?.phone || undefined,
    address: settings?.address
      ? { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'LK' }
      : undefined,
    areaServed: { '@type': 'Country', name: 'Sri Lanka' },
    sameAs: [social?.facebook, social?.instagram, social?.youtube, social?.tripadvisor].filter(Boolean),
  }
}

export function websiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: localizedUrl('/', locale),
    name: SITE_NAME,
    inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: localizedUrl(item.path, locale),
    })),
  }
}

/**
 * Tour = TouristTrip (itinerary semantics) + Product (offers & review stars in Google).
 * Ratings only come from approved, genuine reviews.
 */
export function tourJsonLd(tour: Tour, reviews: PublicReview[], locale: Locale) {
  const url = localizedUrl(`/tours/${tour.slug}`, locale)
  const images = [populated(tour.heroImage), ...populatedList(tour.gallery)].map(imageUrl).filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': ['TouristTrip', 'Product'],
    '@id': `${url}#tour`,
    name: tour.title,
    description: tour.summary,
    url,
    image: images,
    brand: { '@id': `${SITE_URL}/#organization` },
    provider: { '@id': `${SITE_URL}/#organization` },
    touristType: populatedList(tour.tripTypes).map((t) => t.name),
    itinerary: tour.itinerary?.length
      ? {
          '@type': 'ItemList',
          numberOfItems: tour.itinerary.length,
          itemListElement: tour.itinerary.map((day, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'TouristAttraction',
              name: `Day ${index + 1}: ${day.title}`,
            },
          })),
        }
      : undefined,
    offers: {
      '@type': 'Offer',
      price: tour.startingPrice,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url,
      seller: { '@id': `${SITE_URL}/#organization` },
    },
    aggregateRating:
      tour.ratingCount && tour.ratingAverage
        ? {
            '@type': 'AggregateRating',
            ratingValue: tour.ratingAverage,
            reviewCount: tour.ratingCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    review: reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      name: r.title,
      reviewBody: r.body,
      datePublished: r.createdAt,
      author: { '@type': 'Person', name: r.name },
      reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    })),
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function itemListJsonLd(items: { name: string; path: string }[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: localizedUrl(item.path, locale),
      name: item.name,
    })),
  }
}

export function destinationJsonLd(
  dest: { name: string; summary?: string | null; slug?: string | null; location?: { lat?: number | null; lng?: number | null } },
  image: Media | null,
  locale: Locale,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: dest.name,
    description: dest.summary || undefined,
    url: localizedUrl(`/destinations/${dest.slug}`, locale),
    image: imageUrl(image),
    geo:
      dest.location?.lat && dest.location?.lng
        ? { '@type': 'GeoCoordinates', latitude: dest.location.lat, longitude: dest.location.lng }
        : undefined,
    containedInPlace: { '@type': 'Country', name: 'Sri Lanka' },
  }
}
