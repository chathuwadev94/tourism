import type { CollectionConfig } from 'payload'

import { isAdmin, isStaff } from '../access'

/**
 * Booking requests from tour pages, tailor-made trip requests and the contact form.
 * Online payment (PayHere / Stripe) will later attach to an enquiry → booking.
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'tour', 'travelDate', 'status', 'createdAt'],
    group: 'Customers',
  },
  defaultSort: '-createdAt',
  access: { read: isStaff, create: isStaff, update: isStaff, delete: isAdmin },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'tour',
          options: [
            { label: 'Tour booking', value: 'tour' },
            { label: 'Tailor-made trip', value: 'tailor-made' },
            { label: 'Contact', value: 'contact' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          index: true,
          options: [
            { label: 'New', value: 'new' },
            { label: 'Contacted', value: 'contacted' },
            { label: 'Quoted', value: 'quoted' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Completed', value: 'completed' },
            { label: 'Lost', value: 'lost' },
          ],
        },
      ],
    },
    { name: 'tour', type: 'relationship', relationTo: 'tours' },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text' },
        { name: 'country', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'travelDate', type: 'date' },
        { name: 'flexibleDates', type: 'checkbox' },
        { name: 'adults', type: 'number', min: 1 },
        { name: 'children', type: 'number', min: 0 },
      ],
    },
    {
      name: 'hotelCategory',
      type: 'select',
      options: [
        { label: '3★ Comfort', value: '3-star' },
        { label: '4★ Superior', value: '4-star' },
        { label: '5★ / Boutique luxury', value: '5-star' },
      ],
    },
    { name: 'interests', type: 'text', hasMany: true },
    { name: 'message', type: 'textarea' },
    { name: 'internalNotes', type: 'textarea', admin: { description: 'Staff only.' } },
    {
      name: 'attribution',
      type: 'group',
      admin: { description: 'Marketing source captured automatically (UTM / ad click IDs).', position: 'sidebar' },
      fields: [
        { name: 'locale', type: 'text', admin: { readOnly: true } },
        { name: 'utmSource', type: 'text', admin: { readOnly: true } },
        { name: 'utmMedium', type: 'text', admin: { readOnly: true } },
        { name: 'utmCampaign', type: 'text', admin: { readOnly: true } },
        { name: 'utmTerm', type: 'text', admin: { readOnly: true } },
        { name: 'utmContent', type: 'text', admin: { readOnly: true } },
        { name: 'gclid', type: 'text', admin: { readOnly: true } },
        { name: 'fbclid', type: 'text', admin: { readOnly: true } },
        { name: 'referrer', type: 'text', admin: { readOnly: true } },
        { name: 'landingPage', type: 'text', admin: { readOnly: true } },
      ],
    },
  ],
}
