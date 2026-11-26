import { notFound } from 'next/navigation'

/** Catches unknown multi-segment URLs so they render the localized 404 page inside the layout. */
export default function CatchAll() {
  notFound()
}
