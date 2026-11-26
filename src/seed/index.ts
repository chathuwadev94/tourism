/**
 * Development seed: sample trip types, destinations, tours, reviews, pages and settings.
 *
 *   pnpm seed            → seeds an empty database
 *   pnpm seed:fresh      → wipes tours/destinations/etc. and re-seeds
 *
 * Sample photos/video: Wikimedia Commons (CC licences, see src/seed/assets/credits.json).
 * Replace them with your own media before launch.
 */
import config from '@payload-config'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type Payload } from 'payload'

const force = process.env.SEED_FORCE === 'true'
// A NEW object per operation: Payload plugins (e.g. cloud storage) store per-operation state in `context`
const ctx = () => ({ disableRevalidate: true })

/* ---------------------------------- helpers -------------------------------- */

/** Minimal Lexical rich text from plain paragraphs. */
const richText = (...paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
    })),
  },
})

const list = (...items: string[]) => items.map((text) => ({ text }))

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')
type Credit = { author: string; license: string; source: string }
const credits: Record<string, Credit> = JSON.parse(fs.readFileSync(path.join(ASSETS, 'credits.json'), 'utf8'))

/** Uploads a sample photo/video from src/seed/assets (Wikimedia Commons, see credits.json). */
async function seedMedia(payload: Payload, file: string, alt: string, creditKey = file.replace(/(-poster)?\.\w+$/, '')) {
  const data = fs.readFileSync(path.join(ASSETS, file))
  const c = credits[creditKey]
  const mimetype = file.endsWith('.webm') ? 'video/webm' : file.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg'
  return payload.create({
    collection: 'media',
    context: ctx(),
    data: { alt, credit: c ? `Photo: ${c.author} · ${c.license} · Wikimedia Commons` : undefined },
    file: { data, mimetype, name: file, size: data.length },
  })
}

/* ------------------------------------ seed --------------------------------- */

async function seed() {
  const payload = await getPayload({ config })

  const existing = await payload.count({ collection: 'tours' })
  if (existing.totalDocs > 0 && !force) {
    payload.logger.info('Database already has tours. Run `pnpm seed:fresh` to wipe and re-seed.')
    process.exit(0)
  }

  if (force) {
    payload.logger.info('Wiping content collections…')
    // Globals reference media/tours/offers (slide images are required) → detach before deleting
    await payload.updateGlobal({ slug: 'site-settings', context: ctx(), data: { defaultShareImage: null } })
    for (const collection of ['pages', 'reviews', 'enquiries', 'offers', 'tours', 'trip-types', 'destinations', 'media'] as const) {
      await payload.delete({ collection, where: { id: { exists: true } }, context: ctx() })
    }
  }

  // Admin user
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com'
  const { totalDocs: adminExists } = await payload.count({ collection: 'users', where: { email: { equals: adminEmail } } })
  if (!adminExists) {
    const password = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url')
    await payload.create({ collection: 'users', data: { email: adminEmail, password, name: 'Admin', role: 'admin' } })
    payload.logger.info(`Admin user created → ${adminEmail} / ${password}  (change this password!)`)
  }

  payload.logger.info('Creating images…')
  const img = {
    sigiriya: await seedMedia(payload, 'sigiriya.jpg', 'Sigiriya Lion Rock fortress seen from Pidurangala rock'),
    kandy: await seedMedia(payload, 'kandy.jpg', 'Temple of the Sacred Tooth Relic (Sri Dalada Maligawa) in Kandy'),
    ella: await seedMedia(payload, 'ella.jpg', 'Nine Arch Bridge in Demodara near Ella surrounded by jungle'),
    galle: await seedMedia(payload, 'galle.jpg', 'Galle Fort lighthouse by the Indian Ocean'),
    yala: await seedMedia(payload, 'yala.jpg', 'Sri Lankan leopard in Yala National Park'),
    nuwaraEliya: await seedMedia(payload, 'nuwara-eliya.jpg', 'Green tea plantation hills near Nuwara Eliya'),
    mirissa: await seedMedia(payload, 'mirissa.jpg', 'Palm-fringed Mirissa beach on the south coast'),
    elephants: await seedMedia(payload, 'elephants.jpg', 'Herd of wild elephants at Minneriya National Park'),
    trainPoster: await seedMedia(payload, 'hill-country-train-poster.jpg', 'Red hill-country train at Pattipola station'),
    trainVideo: await seedMedia(payload, 'hill-country-train.webm', 'Hill-country train passing Pattipola station'),
  }

  payload.logger.info('Creating trip types…')
  const typeData = [
    { name: 'Cultural & Heritage', slug: 'cultural-heritage', summary: 'Ancient kingdoms, temples and UNESCO World Heritage sites.', image: img.sigiriya.id },
    { name: 'Wildlife & Safari', slug: 'wildlife-safari', summary: 'Leopards, elephants and sloth bears in Yala, Udawalawe and Wilpattu.', image: img.elephants.id },
    { name: 'Beach Holidays', slug: 'beach-holidays', summary: 'Golden beaches, whale watching and surf along the south coast.', image: img.mirissa.id },
    { name: 'Hill Country & Tea', slug: 'hill-country-tea', summary: 'Scenic train rides, waterfalls and tea plantations.', image: img.nuwaraEliya.id },
    { name: 'Honeymoon', slug: 'honeymoon', summary: 'Romantic boutique hotels and private experiences for couples.', image: img.galle.id },
  ]
  const types: Record<string, number> = {}
  for (const [order, t] of typeData.entries()) {
    const doc = await payload.create({ collection: 'trip-types', context: ctx(), data: { ...t, order, description: richText(t.summary) } })
    types[t.slug] = doc.id
  }

  payload.logger.info('Creating destinations…')
  const destData = [
    { name: 'Sigiriya', slug: 'sigiriya', region: 'cultural-triangle', image: img.sigiriya, lat: 7.957, lng: 80.7603, summary: 'The 5th-century Lion Rock fortress rising 200 m above the jungle.' },
    { name: 'Kandy', slug: 'kandy', region: 'hill-country', image: img.kandy, lat: 7.2906, lng: 80.6337, summary: "Sri Lanka's cultural capital and home of the Temple of the Tooth." },
    { name: 'Nuwara Eliya', slug: 'nuwara-eliya', region: 'hill-country', image: img.nuwaraEliya, lat: 6.9497, lng: 80.7891, summary: '"Little England": cool climate, colonial bungalows and tea estates.' },
    { name: 'Ella', slug: 'ella', region: 'hill-country', image: img.ella, lat: 6.8667, lng: 81.0466, summary: 'Nine Arch Bridge, Little Adam\'s Peak and the famous train ride.' },
    { name: 'Yala National Park', slug: 'yala', region: 'south-coast', image: img.yala, lat: 6.3725, lng: 81.5185, summary: 'The best place in the world to spot leopards in the wild.' },
    { name: 'Galle', slug: 'galle', region: 'south-coast', image: img.galle, lat: 6.0329, lng: 80.2168, summary: 'A Dutch colonial fort town with cobbled streets and ocean views.' },
    { name: 'Mirissa', slug: 'mirissa', region: 'south-coast', image: img.mirissa, lat: 5.9483, lng: 80.4716, summary: 'Palm-fringed beach and the best whale watching in Sri Lanka.' },
  ] as const
  const dest: Record<string, number> = {}
  for (const d of destData) {
    const doc = await payload.create({
      collection: 'destinations',
      context: ctx(),
      data: {
        name: d.name,
        slug: d.slug,
        region: d.region,
        summary: d.summary,
        description: richText(d.summary, 'Our local guides will show you the highlights as well as hidden gems away from the crowds.'),
        coverImage: d.image.id,
        location: { lat: d.lat, lng: d.lng },
      },
    })
    dest[d.slug] = doc.id
  }

  payload.logger.info('Creating tours…')
  const commonInclusions = list(
    'Private air-conditioned vehicle with English-speaking chauffeur guide',
    'Accommodation in selected hotels with daily breakfast',
    'Airport pick-up and drop-off',
    'Bottled water during the tour',
  )
  const commonExclusions = list('International flights', 'Entrance fees (optional package available)', 'Visa (ETA)', 'Tips and personal expenses')

  const tour1 = await payload.create({
    collection: 'tours',
    context: ctx(),
    data: {
      _status: 'published',
      title: 'Classic Sri Lanka Round Trip: 10 Days',
      slug: 'classic-sri-lanka-10-days',
      summary: 'Ancient cities, the Temple of the Tooth, the hill-country train, a leopard safari and the beaches of the south coast, all in one perfectly paced trip.',
      description: richText(
        'Our most popular itinerary covers all the highlights of Sri Lanka in ten relaxed days.',
        'Climb Sigiriya at sunrise, ride the blue train through the tea hills, spot leopards in Yala and end with lazy days on the south coast.',
      ),
      highlights: list('Sunrise climb of Sigiriya Rock', 'Temple of the Tooth in Kandy', 'Scenic train ride Nanu Oya → Ella', 'Jeep safari in Yala National Park', 'Galle Fort walking tour'),
      tripTypes: [types['cultural-heritage'], types['wildlife-safari'], types['hill-country-tea']],
      destinations: [dest.sigiriya, dest.kandy, dest['nuwara-eliya'], dest.ella, dest.yala, dest.galle],
      durationDays: 10,
      durationNights: 9,
      difficulty: 'easy',
      groupSizeMin: 1,
      groupSizeMax: 12,
      heroImage: img.sigiriya.id,
      gallery: [img.sigiriya.id, img.kandy.id, img.ella.id, img.trainPoster.id, img.yala.id, img.galle.id, img.nuwaraEliya.id],
      video: { source: 'upload', file: img.trainVideo.id },
      itinerary: [
        { title: 'Arrival: Colombo to Sigiriya', destinations: [dest.sigiriya], description: richText('Welcome to Sri Lanka! Your guide meets you at the airport for the drive to the Cultural Triangle.'), activities: list('Airport welcome', 'Village walk'), accommodation: 'Jungle lodge, Sigiriya', travelTime: '4 h drive', meals: ['dinner'] },
        { title: 'Sigiriya Rock & Dambulla Cave Temple', destinations: [dest.sigiriya], description: richText('Climb the Lion Rock early before the heat, then visit the painted caves of Dambulla.'), activities: list('Sigiriya climb', 'Dambulla caves'), accommodation: 'Jungle lodge, Sigiriya', meals: ['breakfast'] },
        { title: 'Polonnaruwa & elephant safari', destinations: [dest.sigiriya], description: richText('Cycle through the medieval capital, then watch elephants gather in Minneriya.'), activities: list('Cycling tour', 'Jeep safari'), accommodation: 'Jungle lodge, Sigiriya', meals: ['breakfast'] },
        { title: 'To Kandy via a spice garden', destinations: [dest.kandy], description: richText('Drive to Kandy, visit a spice garden and attend the evening ceremony at the Temple of the Tooth.'), activities: list('Spice garden', 'Temple of the Tooth'), accommodation: 'Boutique hotel, Kandy', travelTime: '3 h drive', meals: ['breakfast'] },
        { title: 'Tea country: Nuwara Eliya', destinations: [dest['nuwara-eliya']], description: richText('Wind up into the mountains, visit a tea factory and stroll around "Little England".'), activities: list('Tea factory tour', 'Gregory Lake'), accommodation: 'Colonial bungalow, Nuwara Eliya', travelTime: '3 h drive', meals: ['breakfast', 'dinner'] },
        { title: 'The famous train ride to Ella', destinations: [dest.ella], description: richText('One of the most beautiful train journeys in the world, through tea estates and misty valleys.'), activities: list('Train ride', 'Nine Arch Bridge'), accommodation: 'Mountain-view hotel, Ella', travelTime: '3 h train', meals: ['breakfast'] },
        { title: "Ella: Little Adam's Peak & to Yala", destinations: [dest.ella, dest.yala], description: richText("Morning hike to Little Adam's Peak, then descend to the dry zone near Yala."), activities: list('Easy hike', 'Ravana waterfall'), accommodation: 'Safari camp, Yala', travelTime: '3 h drive', meals: ['breakfast', 'dinner'] },
        { title: 'Yala leopard safari & to Galle', destinations: [dest.yala, dest.galle], description: richText('Early morning jeep safari in search of leopards, elephants and crocodiles, then on to the coast.'), activities: list('Jeep safari'), accommodation: 'Beach hotel, Galle', travelTime: '3 h drive', meals: ['breakfast'] },
        { title: 'Galle Fort & beach time', destinations: [dest.galle], description: richText('Walk the ramparts of the Dutch fort and enjoy the afternoon on the beach.'), activities: list('Galle Fort walk'), accommodation: 'Beach hotel, Galle', meals: ['breakfast'] },
        { title: 'Departure', destinations: [], description: richText('Transfer to the airport for your flight home.'), activities: list('Airport transfer'), travelTime: '2 h drive', meals: ['breakfast'] },
      ],
      startingPrice: 1290,
      priceTiers: [
        { label: '2 travellers · 3★ hotels', pricePerPerson: 1290 },
        { label: '2 travellers · 4★ hotels', pricePerPerson: 1590 },
        { label: '2 travellers · 5★ / boutique', pricePerPerson: 2290 },
        { label: '4 travellers · 4★ hotels', pricePerPerson: 1290 },
      ],
      inclusions: [...commonInclusions, list('Jeep safari in Yala & Minneriya')[0]],
      exclusions: commonExclusions,
      faqs: [
        { question: 'Can I change the itinerary?', answer: 'Yes. Every tour is private, so we can add, remove or swap days and hotels.' },
        { question: 'When is the best time to go?', answer: 'December to April is ideal for this route (west & south coast). The hill country is pleasant all year.' },
      ],
      featured: true,
    },
  })

  const tour2 = await payload.create({
    collection: 'tours',
    context: ctx(),
    data: {
      _status: 'published',
      title: 'Wildlife & Safari Adventure: 7 Days',
      slug: 'wildlife-safari-7-days',
      summary: 'Leopards in Yala, elephant herds in Udawalawe, whales off Mirissa: a week for nature lovers.',
      description: richText('A week focused on Sri Lanka’s incredible wildlife with expert naturalists.'),
      highlights: list('Two game drives in Yala', 'Udawalawe Elephant Transit Home', 'Blue whale watching in Mirissa'),
      tripTypes: [types['wildlife-safari']],
      destinations: [dest.yala, dest.mirissa, dest.galle],
      durationDays: 7,
      durationNights: 6,
      difficulty: 'moderate',
      groupSizeMin: 1,
      groupSizeMax: 8,
      heroImage: img.yala.id,
      gallery: [img.yala.id, img.elephants.id, img.mirissa.id, img.galle.id],
      video: { source: 'none' },
      itinerary: [
        { title: 'Arrival & drive to Udawalawe', description: richText('Head south to elephant country.'), accommodation: 'Safari lodge', meals: ['dinner'] },
        { title: 'Udawalawe safari', description: richText('Afternoon jeep safari among hundreds of elephants.'), accommodation: 'Safari lodge', meals: ['breakfast', 'dinner'] },
        { title: 'Yala: afternoon game drive', destinations: [dest.yala], description: richText('Transfer to Yala for the first leopard safari.'), accommodation: 'Tented camp, Yala', meals: ['breakfast', 'lunch', 'dinner'] },
        { title: 'Yala: full-day safari', destinations: [dest.yala], description: richText('A full day in the park with a picnic breakfast.'), accommodation: 'Tented camp, Yala', meals: ['breakfast', 'lunch', 'dinner'] },
        { title: 'To Mirissa', destinations: [dest.mirissa], description: richText('Drive along the coast to Mirissa.'), accommodation: 'Beach villa, Mirissa', meals: ['breakfast'] },
        { title: 'Whale watching', destinations: [dest.mirissa], description: richText('Early boat trip to see blue whales and dolphins (Nov–Apr).'), accommodation: 'Beach villa, Mirissa', meals: ['breakfast'] },
        { title: 'Departure via Galle', destinations: [dest.galle], description: richText('Stop at Galle Fort on the way to the airport.'), meals: ['breakfast'] },
      ],
      startingPrice: 1090,
      priceTiers: [
        { label: '2 travellers · 4★ hotels', pricePerPerson: 1090 },
        { label: '2 travellers · luxury camps', pricePerPerson: 1890 },
      ],
      inclusions: commonInclusions,
      exclusions: commonExclusions,
      featured: true,
    },
  })

  const tour3 = await payload.create({
    collection: 'tours',
    context: ctx(),
    data: {
      _status: 'published',
      title: 'Romantic Honeymoon: Hills & Beaches, 12 Days',
      slug: 'honeymoon-hills-beaches-12-days',
      summary: 'Boutique hotels, a private tea-estate bungalow, candle-lit dinners and a week on a quiet beach.',
      description: richText('Designed for couples who want culture, romance and relaxation.'),
      highlights: list('Private tea-planter bungalow', 'Sunset cruise in Galle', 'Couples Ayurveda massage'),
      tripTypes: [types.honeymoon, types['beach-holidays']],
      destinations: [dest.kandy, dest['nuwara-eliya'], dest.ella, dest.galle, dest.mirissa],
      durationDays: 12,
      durationNights: 11,
      difficulty: 'easy',
      groupSizeMin: 2,
      groupSizeMax: 2,
      heroImage: img.galle.id,
      gallery: [img.galle.id, img.mirissa.id, img.nuwaraEliya.id, img.kandy.id],
      video: { source: 'none' },
      itinerary: Array.from({ length: 12 }, (_, i) => ({
        title: ['Arrival in Kandy', 'Kandy & botanical gardens', 'Tea bungalow', 'Tea bungalow', 'Ella', 'Ella', 'To the coast', 'Galle', 'Beach', 'Beach', 'Beach', 'Departure'][i],
        description: richText('A relaxed day at your own pace.'),
        meals: ['breakfast' as const],
      })),
      startingPrice: 2190,
      inclusions: commonInclusions,
      exclusions: commonExclusions,
      featured: true,
    },
  })

  // Related tours
  await payload.update({ collection: 'tours', id: tour1.id, context: ctx(), data: { relatedTours: [tour2.id, tour3.id] } })

  payload.logger.info('Creating reviews…')
  const reviews = [
    { tour: tour1.id, rating: 5, title: 'Perfectly organised trip', body: 'Our driver-guide was fantastic and the itinerary had the perfect pace. Sigiriya at sunrise and the train to Ella were unforgettable.', name: 'Sophie M.', country: 'France' },
    { tour: tour1.id, rating: 5, title: 'Best holiday ever', body: 'Everything was arranged down to the last detail. The hotels were beautiful and we saw a leopard on our first safari!', name: 'Thomas K.', country: 'Germany' },
    { tour: tour1.id, rating: 4, title: 'Great value', body: 'Very good tour with lots of variety. Some long drives, but our guide made them fun with stops at local places.', name: 'Priya S.', country: 'India' },
    { tour: tour2.id, rating: 5, title: 'Leopards, elephants and whales', body: 'A dream for wildlife lovers. The naturalist in Yala was incredibly knowledgeable.', name: 'James P.', country: 'United Kingdom' },
  ]
  for (const r of reviews) {
    // Not using ctx here: the hook recalculates each tour's rating
    await payload.create({
      collection: 'reviews',
      data: { ...r, email: 'guest@example.com', status: 'approved', travelDate: '2026-02-01' },
    })
  }

  payload.logger.info('Creating pages…')
  const pages = [
    { title: 'About us', slug: 'about-us', content: richText('We are a family-run Sri Lankan travel company creating private, tailor-made tours since 2010.') },
    { title: 'Privacy policy', slug: 'privacy-policy', content: richText('PLACEHOLDER: replace with your privacy policy (GDPR) before launch.') },
    { title: 'Terms & conditions', slug: 'terms', content: richText('PLACEHOLDER: replace with your booking terms and conditions before launch.') },
  ]
  for (const p of pages) {
    await payload.create({
      collection: 'pages',
      context: ctx(),
      data: { title: p.title, slug: p.slug, _status: 'published', layout: [{ blockType: 'content', content: p.content }] },
    })
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx(),
    data: {
      siteName: 'Lanka Tours',
      defaultShareImage: img.sigiriya.id,
      theme: {
        primary: '#0f8a5f',
        sea: '#0794a8',
        sand: '#f2c879',
        deep: '#062f3a',
        surface: '#f4faf8',
        ink: '#0f2e2b',
        headingFont: 'dmSans',
        bodyFont: 'dmSans',
        scriptFont: 'allura',
        radius: 'rounded',
        animations: true,
      },
      email: 'hello@example.com',
      phone: '+94 77 123 4567',
      whatsapp: '94771234567',
      address: 'Colombo, Sri Lanka',
    },
  })

  payload.logger.info('Creating offers…')
  const offerData = [
    { title: 'Early bird 2027: Classic Round Trip', badge: '15% OFF', priceNote: 'From $1,095 instead of $1,290', description: 'Book the 10-day classic round trip before 31 March and travel anytime in 2027.', image: img.kandy.id, tour: tour1.id, validUntil: '2027-03-31' },
    { title: 'Safari season special', badge: 'Free jeep safari', priceNote: 'Extra Minneriya safari included', description: 'Peak elephant gathering season: get a free extra game drive on the wildlife tour.', image: img.yala.id, tour: tour2.id, validUntil: '2027-06-30' },
    { title: 'Honeymooners: a free beach night', badge: '1 night free', priceNote: '12 days for the price of 11', description: 'Celebrate together: your 12th night on the south coast is on us.', image: img.mirissa.id, tour: tour3.id, validUntil: '2027-09-30' },
  ]
  const offers = []
  for (const [order, o] of offerData.entries()) {
    offers.push(await payload.create({ collection: 'offers', context: ctx(), data: { ...o, order, active: true } }))
  }

  payload.logger.info('Building the home page…')
  const homePage = await payload.create({
    collection: 'pages',
    context: ctx(),
    data: {
      title: 'Home',
      slug: 'home',
      _status: 'published',
      layout: [
        {
          blockType: 'heroSlider',
          interval: 7,
          slides: [
            { image: img.sigiriya.id, eyebrow: 'Ayubowan', title: 'An island escape awaits you', subtitle: 'Private tours with local experts: ancient cities, wild elephants, misty tea hills and golden beaches.', ctaLabel: 'Explore tours', ctaLink: '/tours' },
            { image: img.trainPoster.id, video: img.trainVideo.id, eyebrow: 'Hill country', title: 'Ride the most scenic train in the world', subtitle: 'Wind through tea plantations and cloud forests from Kandy to Ella.', ctaLabel: 'Hill country tours', ctaLink: '/tours/type/hill-country-tea' },
            { image: img.elephants.id, eyebrow: 'Into the wild', title: 'Meet the giants of Minneriya', subtitle: 'Hundreds of wild elephants gather every dry season. Join a private jeep safari.', ctaLabel: 'Wildlife safaris', ctaLink: '/tours/type/wildlife-safari' },
            { image: img.mirissa.id, eyebrow: 'Island life', title: 'Unwind on golden beaches', subtitle: 'Whale watching, surf and sunsets on the south coast.', ctaLabel: 'Beach holidays', ctaLink: '/tours/type/beach-holidays' },
          ],
        },
        {
          blockType: 'destinations',
          eyebrow: 'Plan your dream holiday',
          heading: 'Best places in *Sri Lanka*',
          source: 'manual',
          layout: 'mosaic',
          limit: 5,
          destinations: [dest.sigiriya, dest.ella, dest.kandy, dest.galle, dest.yala],
        },
        { blockType: 'offers', eyebrow: 'Limited time', background: 'dark', limit: 3 },
        { blockType: 'featuredTours', eyebrow: 'Handpicked journeys', source: 'featured', limit: 6, showViewAll: true, background: 'default' },
        { blockType: 'tripTypes', eyebrow: 'Travel your way', background: 'white' },
        { blockType: 'whyUs', eyebrow: 'Local experts since 2010', background: 'tinted' },
        { blockType: 'reviews', eyebrow: 'Moments worth chasing', limit: 3 },
        {
          blockType: 'callToAction',
          title: 'Not sure where to *start*?',
          body: 'Tell us your dates and interests, and we will design a personal itinerary for free within 24 hours.',
          buttonLabel: 'Request a tailor-made trip',
          buttonLink: '/tailor-made',
          image: img.nuwaraEliya.id,
        },
      ],
    },
  })

  // Translations: same structure, localized text fields only (FR / DE / HI)
  const tr = {
    fr: {
      slides: [
        ['Une île d’évasion vous attend', 'Circuits privés avec des experts locaux : cités anciennes, éléphants sauvages, collines de thé et plages dorées.', 'Voir les circuits'],
        ['Le plus beau train du monde', 'Traversez plantations de thé et forêts de nuages de Kandy à Ella.', 'Circuits hauts plateaux'],
        ['Les géants de Minneriya', 'Des centaines d’éléphants sauvages se rassemblent chaque saison sèche. Partez en safari privé en jeep.', 'Safaris'],
        ['Détente sur des plages dorées', 'Baleines, surf et couchers de soleil sur la côte sud.', 'Séjours plage'],
      ],
      eyebrows: ['Ayubowan', 'Hauts plateaux', 'Au cœur de la nature', 'Vie insulaire'],
      blocks: {
        destinations: { eyebrow: 'Planifiez vos vacances de rêve', heading: 'Les plus beaux lieux du *Sri Lanka*' },
        offers: { eyebrow: 'Durée limitée' },
        featuredTours: { eyebrow: 'Voyages sélectionnés' },
        tripTypes: { eyebrow: 'Voyagez à votre façon' },
        whyUs: { eyebrow: 'Experts locaux depuis 2010' },
        reviews: { eyebrow: 'Des moments inoubliables' },
      },
      cta: ['Vous ne savez pas par où *commencer* ?', 'Indiquez-nous vos dates et vos envies : nous créons gratuitement un itinéraire personnalisé sous 24 heures.', 'Demander un voyage sur mesure'],
      offers: [
        ['Early bird 2027 : Circuit classique', '-15 %', 'Dès 1 095 $ au lieu de 1 290 $', 'Réservez avant le 31 mars et voyagez quand vous voulez en 2027.'],
        ['Spécial saison des safaris', 'Safari offert', 'Safari supplémentaire à Minneriya inclus', 'Haute saison des éléphants : un safari en jeep supplémentaire offert.'],
        ['Jeunes mariés : une nuit offerte', '1 nuit offerte', '12 jours au prix de 11', 'Votre 12e nuit sur la côte sud est offerte.'],
      ],
    },
    de: {
      slides: [
        ['Ein Inselparadies erwartet Sie', 'Private Rundreisen mit lokalen Experten: antike Königsstädte, wilde Elefanten, Teeberge und goldene Strände.', 'Rundreisen ansehen'],
        ['Die schönste Zugfahrt der Welt', 'Durch Teeplantagen und Nebelwälder von Kandy nach Ella.', 'Hochland-Reisen'],
        ['Die Riesen von Minneriya', 'Hunderte wilde Elefanten versammeln sich jede Trockenzeit. Erleben Sie sie auf einer privaten Jeep-Safari.', 'Safaris'],
        ['Entspannen an goldenen Stränden', 'Wale, Surfen und Sonnenuntergänge an der Südküste.', 'Badeurlaub'],
      ],
      eyebrows: ['Ayubowan', 'Hochland', 'Ab in die Wildnis', 'Inselleben'],
      blocks: {
        destinations: { eyebrow: 'Planen Sie Ihren Traumurlaub', heading: 'Die schönsten Orte in *Sri Lanka*' },
        offers: { eyebrow: 'Nur für kurze Zeit' },
        featuredTours: { eyebrow: 'Handverlesene Reisen' },
        tripTypes: { eyebrow: 'Reisen Sie auf Ihre Art' },
        whyUs: { eyebrow: 'Lokale Experten seit 2010' },
        reviews: { eyebrow: 'Unvergessliche Momente' },
      },
      cta: ['Sie wissen nicht, wo Sie *anfangen* sollen?', 'Nennen Sie uns Reisezeit und Interessen: Wir erstellen Ihnen kostenlos innerhalb von 24 Stunden eine persönliche Route.', 'Individuelle Reise anfragen'],
      offers: [
        ['Frühbucher 2027: Klassische Rundreise', '15 % RABATT', 'Ab 1.095 $ statt 1.290 $', 'Bis 31. März buchen und 2027 jederzeit reisen.'],
        ['Safari-Saison-Special', 'Gratis Jeep-Safari', 'Zusätzliche Minneriya-Safari inklusive', 'Hochsaison der Elefanten: eine zusätzliche Pirschfahrt gratis.'],
        ['Flitterwochen: eine Strandnacht gratis', '1 Nacht gratis', '12 Tage zum Preis von 11', 'Ihre 12. Nacht an der Südküste geht auf uns.'],
      ],
    },
    hi: {
      slides: [
        ['एक द्वीप आपका इंतज़ार कर रहा है', 'स्थानीय विशेषज्ञों के साथ निजी टूर: प्राचीन नगर, जंगली हाथी, चाय की पहाड़ियाँ और सुनहरे समुद्र तट।', 'टूर देखें'],
        ['दुनिया की सबसे ख़ूबसूरत ट्रेन यात्रा', 'कैंडी से एला तक चाय बागानों और बादलों से ढके जंगलों के बीच सफ़र करें।', 'पहाड़ी टूर'],
        ['मिन्नेरिया के विशाल हाथी', 'हर सूखे मौसम में सैकड़ों जंगली हाथी इकट्ठा होते हैं। निजी जीप सफ़ारी पर चलें।', 'वन्यजीव सफ़ारी'],
        ['सुनहरे समुद्र तटों पर आराम करें', 'दक्षिणी तट पर व्हेल, सर्फ़िंग और सूर्यास्त।', 'बीच हॉलिडे'],
      ],
      eyebrows: ['आयुबोवन', 'पहाड़ी इलाका', 'जंगल की ओर', 'द्वीप जीवन'],
      blocks: {
        destinations: { eyebrow: 'अपनी सपनों की छुट्टी की योजना बनाएँ', heading: '*श्रीलंका* की सबसे ख़ूबसूरत जगहें' },
        offers: { eyebrow: 'सीमित समय' },
        featuredTours: { eyebrow: 'चुनिंदा यात्राएँ' },
        tripTypes: { eyebrow: 'अपने अंदाज़ में यात्रा करें' },
        whyUs: { eyebrow: '2010 से स्थानीय विशेषज्ञ' },
        reviews: { eyebrow: 'यादगार पल' },
      },
      cta: ['समझ नहीं आ रहा कहाँ से *शुरू* करें?', 'हमें अपनी तारीख़ें और रुचियाँ बताएँ, हम 24 घंटे के भीतर मुफ़्त में आपके लिए निजी यात्रा कार्यक्रम बनाएँगे।', 'कस्टम यात्रा का अनुरोध करें'],
      offers: [
        ['अर्ली बर्ड 2027: क्लासिक राउंड ट्रिप', '15% छूट', '$1,290 की जगह $1,095 से', '31 मार्च से पहले बुक करें और 2027 में कभी भी यात्रा करें।'],
        ['सफ़ारी सीज़न स्पेशल', 'मुफ़्त जीप सफ़ारी', 'मिन्नेरिया सफ़ारी शामिल', 'हाथियों के मौसम में एक अतिरिक्त सफ़ारी मुफ़्त।'],
        ['हनीमून: समुद्र तट पर एक रात मुफ़्त', '1 रात मुफ़्त', '11 की कीमत में 12 दिन', 'दक्षिणी तट पर आपकी 12वीं रात हमारी ओर से।'],
      ],
    },
  } as const

  const homeEn = await payload.findByID({ collection: 'pages', id: homePage.id, locale: 'en', depth: 0 })
  for (const locale of ['fr', 'de', 'hi'] as const) {
    const t = tr[locale]
    await payload.update({
      collection: 'pages',
      id: homePage.id,
      locale,
      context: ctx(),
      data: {
        title: { fr: 'Accueil', de: 'Startseite', hi: 'होम' }[locale],
        _status: 'published',
        layout: (homeEn.layout ?? []).map((block) => {
          if (block.blockType === 'heroSlider') {
            return {
              ...block,
              slides: (block.slides ?? []).map((slide, i) => ({
                ...slide,
                eyebrow: t.eyebrows[i] ?? slide.eyebrow,
                title: t.slides[i]?.[0] ?? slide.title,
                subtitle: t.slides[i]?.[1] ?? slide.subtitle,
                ctaLabel: t.slides[i]?.[2] ?? slide.ctaLabel,
              })),
            }
          }
          const texts = (t.blocks as Record<string, { eyebrow?: string; heading?: string }>)[block.blockType]
          if (texts) return { ...block, ...texts }
          if (block.blockType === 'callToAction') {
            return { ...block, title: t.cta[0], body: t.cta[1], buttonLabel: t.cta[2] }
          }
          return block
        }),
      },
    })
    for (const [i, offer] of offers.entries()) {
      const [title, badge, priceNote, description] = t.offers[i]
      await payload.update({ collection: 'offers', id: offer.id, locale, context: ctx(), data: { title, badge, priceNote, description } })
    }
  }

  // The seed runs outside Next.js, so cache tags can't be revalidated: drop the local data cache
  // (`next build` cache and the Next 16 dev-server cache)
  for (const dir of ['.next/cache/fetch-cache', '.next/dev/cache/fetch-cache']) fs.rmSync(dir, { recursive: true, force: true })

  payload.logger.info('✅ Seed complete (restart `pnpm dev` / rebuild to see the new content)')
  process.exit(0)
}

// `payload run` exits once the module has been evaluated → top-level await is required
try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
