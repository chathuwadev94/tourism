import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

/** Payload Local API (direct DB access, no HTTP round trip). Server-only. */
export const getPayloadClient = () => getPayload({ config })
