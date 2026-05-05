"use client"

import { useState } from "react"
import { Shield, RefreshCw } from "lucide-react"
import { EndpointMonitor } from "@/components/endpoint-monitor"
import { StatsCards } from "@/components/stats-cards"
import { Button } from "@/components/ui/button"
import { defaultEndpoints, type Endpoint } from "@/lib/endpoints"

function normalizeEndpoint(url: string) {
  const trimmed = url.trim()
  if (!trimmed) return trimmed
  return trimmed.replace(/^https?:\/\//i, "").replace(/\/$/, "")
}

export default function Home() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>(defaultEndpoints)
  const [isScanning, setIsScanning] = useState(false)
  const [scanningId, setScanningId] = useState<string | null>(null)
  const [syncActive, setSyncActive] = useState(true)

  const applyScanData = (endpoint: Endpoint, data: any): Endpoint => ({
    ...endpoint,
    status: data.status || "review",
    lastScan: data.scannedAt,
    scanResults: data.results || [],
    totalResults: data.totalMatches || 0,
    httpStatus: data.httpStatus,
    pageTitle: data.pageTitle,
    metaDescription: data.metaDescription,
    finalUrl: data.finalUrl,
    htmlSize: data.htmlSize,
    responseTimeMs: data.responseTimeMs,
    error: data.error,
  })

  const fetchHtmlForEndpoint = async (endpoint: Endpoint): Promise<Endpoint> => {
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: endpoint.url, type: "all" }),
      })

      const data = await response.json()
      return applyScanData(endpoint, data)
    } catch (error) {
      return {
        ...endpoint,
        status: "review",
        error: error instanceof Error ? error.message : "Gagal melakukan HTML fetch",
        lastScan: new Date().toISOString(),
      }
    }
  }

  const handleAddEndpoint = (url: string) => {
    const cleanUrl = normalizeEndpoint(url)
    if (!cleanUrl) return
    if (endpoints.some((endpoint) => endpoint.url === cleanUrl)) return

    const newEndpoint: Endpoint = {
      id: `#${String(endpoints.length + 1).padStart(2, "0")}`,
      url: cleanUrl,
      status: "review",
    }
    setEndpoints([...endpoints, newEndpoint])
  }

  const handleDeleteEndpoint = (id: string) => {
    setEndpoints(endpoints.filter((e) => e.id !== id))
  }

  const handleScanOne = async (id: string) => {
    const target = endpoints.find((endpoint) => endpoint.id === id)
    if (!target) return

    setScanningId(id)
    const updated = await fetchHtmlForEndpoint(target)
    setEndpoints((current) => current.map((endpoint) => (endpoint.id === id ? updated : endpoint)))
    setScanningId(null)
  }

  const handleScanAll = async () => {
    setIsScanning(true)

    try {
      const updatedEndpoints = await Promise.all(endpoints.map(fetchHtmlForEndpoint))
      setEndpoints(updatedEndpoints)
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  Registry Monitoring Endpoint UNDIP
                </h1>
                <p className="text-sm text-muted-foreground">
                  Mode deteksi: direct HTML fetching, tanpa DuckDuckGo/Bing/search engine scraping.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 text-sm ${
                  syncActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    syncActive ? "bg-primary animate-pulse" : "bg-muted-foreground"
                  }`}
                />
                {syncActive ? "MONITORING AKTIF" : "MONITORING NONAKTIF"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSyncActive(!syncActive)}
                className="text-muted-foreground"
              >
                <RefreshCw className={`h-4 w-4 ${syncActive ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <StatsCards endpoints={endpoints} />

        <EndpointMonitor
          endpoints={endpoints}
          onAddEndpoint={handleAddEndpoint}
          onDeleteEndpoint={handleDeleteEndpoint}
          onScanAll={handleScanAll}
          onScanOne={handleScanOne}
          isScanning={isScanning}
          scanningId={scanningId}
        />
      </div>
    </main>
  )
}
