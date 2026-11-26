import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'

const hasRole = (user: unknown, roles: Role[]): boolean =>
  Boolean(user && typeof user === 'object' && 'role' in user && roles.includes((user as { role: Role }).role))

export const anyone: Access = () => true

/** Full administrators only (users, settings, deletes of business data). */
export const isAdmin: Access = ({ req: { user } }) => hasRole(user, ['admin'])

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, ['admin'])

/** Any logged-in staff member (admin or content editor). */
export const isStaff: Access = ({ req: { user } }) => hasRole(user, ['admin', 'editor'])

/** Public sees published documents only; staff see drafts too. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (hasRole(user, ['admin', 'editor'])) return true
  return { _status: { equals: 'published' } }
}
