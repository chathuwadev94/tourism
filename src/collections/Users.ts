import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isStaff } from '../access'

/** Staff accounts for the admin panel (not travellers). */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Admin',
  },
  auth: true,
  access: {
    read: isStaff,
    create: isAdmin,
    update: ({ req: { user }, id }) => Boolean(user && (user.role === 'admin' || user.id === id)),
    delete: isAdmin,
    // Only staff can log into /admin
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { update: isAdminField },
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor (content only)', value: 'editor' },
      ],
    },
  ],
}
