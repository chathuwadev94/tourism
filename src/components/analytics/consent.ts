export const CONSENT_STORAGE_KEY = 'lt_consent_v1'
export const OPEN_CONSENT_EVENT = 'lt:open-consent'

export type ConsentState = {
  analytics_storage: 'granted' | 'denied'
  ad_storage: 'granted' | 'denied'
  ad_user_data: 'granted' | 'denied'
  ad_personalization: 'granted' | 'denied'
}

export const consentFor = (analytics: boolean, marketing: boolean): ConsentState => ({
  analytics_storage: analytics ? 'granted' : 'denied',
  ad_storage: marketing ? 'granted' : 'denied',
  ad_user_data: marketing ? 'granted' : 'denied',
  ad_personalization: marketing ? 'granted' : 'denied',
})
