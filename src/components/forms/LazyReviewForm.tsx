'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

// Review form JS is downloaded only when the visitor decides to write a review
const ReviewForm = dynamic(() => import('./ReviewForm').then((m) => m.ReviewForm), {
  loading: () => <div className="h-96 animate-pulse rounded-2xl bg-primary-50" />,
})

export function LazyReviewForm({ tourId, buttonLabel }: { tourId: number; buttonLabel: string }) {
  const [open, setOpen] = useState(false)
  if (!open) {
    return (
      <button type="button" className="btn-secondary" onClick={() => setOpen(true)}>
        {buttonLabel}
      </button>
    )
  }
  return (
    <div className="rounded-2xl border border-line p-6">
      <ReviewForm tourId={tourId} />
    </div>
  )
}
