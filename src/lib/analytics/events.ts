/**
 * Typed GTM dataLayer events. GA4 recommended event names are used where they exist,
 * so GA4 ecommerce/lead reports work without extra mapping in GTM.
 *
 * In GTM: create a "Custom Event" trigger per event name and map the params as
 * Data Layer Variables (e.g. ecommerce.items, lead_type, tour_id).
 */

export type AnalyticsItem = {
  item_id: string
  item_name: string
  item_category?: string
  price?: number
  quantity?: number
  index?: number
}

export type AnalyticsEventMap = {
  view_item_list: { item_list_id: string; item_list_name: string; items: AnalyticsItem[] }
  select_item: { item_list_id: string; item_list_name: string; items: AnalyticsItem[] }
  view_item: { currency: 'USD'; value: number; items: AnalyticsItem[] }
  begin_checkout: { currency: 'USD'; value: number; items: AnalyticsItem[] }
  /** Main conversion: enquiry/booking request submitted */
  generate_lead: { lead_type: 'tour' | 'tailor-made' | 'contact'; currency?: 'USD'; value?: number; tour_id?: string; tour_name?: string }
  submit_review: { tour_id: string; rating: number }
  contact_click: { method: 'whatsapp' | 'phone' | 'email'; location: string }
  video_start: { video_provider: 'youtube' | 'upload'; video_title: string }
  filter_tours: { filter_type?: string; filter_destination?: string; filter_duration?: string; sort?: string }
  /** Hero slider button clicked (GA4 promotion event) */
  select_promotion: { promotion_id: string; promotion_name: string; creative_slot: string }
  share: { method: string; content_type: string; item_id: string }
}

export type AnalyticsEventName = keyof AnalyticsEventMap

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

const ECOMMERCE_EVENTS = new Set<AnalyticsEventName>(['view_item_list', 'select_item', 'view_item', 'begin_checkout'])

/** Push an event to the GTM dataLayer. Safe to call before GTM loads (events are queued). */
export function track<E extends AnalyticsEventName>(event: E, params: AnalyticsEventMap[E]) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  if (ECOMMERCE_EVENTS.has(event)) {
    // GA4 requires clearing the previous ecommerce object
    window.dataLayer.push({ ecommerce: null })
    window.dataLayer.push({ event, ecommerce: params })
  } else {
    window.dataLayer.push({ event, ...params })
  }
  if (process.env.NODE_ENV === 'development') console.debug('[analytics]', event, params)
}
