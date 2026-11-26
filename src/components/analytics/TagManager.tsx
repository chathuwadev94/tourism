import { GoogleTagManager } from '@next/third-parties/google'
import Script from 'next/script'

import { CONSENT_STORAGE_KEY } from './consent'

/**
 * Google Tag Manager with Consent Mode v2.
 * 1. Before anything loads, consent defaults to "denied" (required for EU/UK visitors).
 * 2. A previously saved choice is re-applied immediately.
 * 3. GTM loads after hydration (doesn't block rendering). GA4 / Meta Pixel / Google Ads tags
 *    live in GTM and respect the consent state.
 */
export function TagManager() {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID
  if (!gtmId) return null

  const consentDefaults = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);
try{var c=JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}')||'null');if(c&&c.state)gtag('consent','update',c.state);}catch(e){}`

  return (
    <>
      {/* App Router supports beforeInteractive in the root layout; consent defaults must run before GTM */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
      <Script id="consent-defaults" strategy="beforeInteractive">
        {consentDefaults}
      </Script>
      <GoogleTagManager gtmId={gtmId} />
    </>
  )
}
