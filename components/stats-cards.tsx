"use client"

import type { Endpoint } from "@/lib/endpoints"

interface StatsCardsProps {
  endpoints: Endpoint[]
}

export function StatsCards({ endpoints }: StatsCardsProps) {
  const total = endpoints.length
  const safe = endpoints.filter((e) => e.status === "safe").length
  const review = endpoints.filter((e) => e.status === "review").length
  const detected = endpoints.filter((e) => e.status === "detected").length

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground mb-1">Total Endpoint</p>
        <p className="text-2xl font-bold text-foreground">{total}</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground mb-1">Aman</p>
        <p className="text-2xl font-bold text-success">{safe}</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground mb-1">Perlu Tinjau</p>
        <p className="text-2xl font-bold text-warning">{review}</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground mb-1">Terindikasi</p>
        <p className="text-2xl font-bold text-destructive">{detected}</p>
      </div>
    </div>
  )
}
