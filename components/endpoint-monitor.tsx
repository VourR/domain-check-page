"use client"

import { useState } from "react"
import { Plus, Search, Trash2, Eye, AlertTriangle, ShieldCheck, ShieldAlert, ExternalLink, FileText, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { type Endpoint } from "@/lib/endpoints"

interface EndpointMonitorProps {
  endpoints: Endpoint[]
  onAddEndpoint: (url: string) => void
  onDeleteEndpoint: (id: string) => void
  onScanAll: () => void
  onScanOne: (id: string) => void
  isScanning: boolean
  scanningId?: string | null
}

function toHref(url: string) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

function formatBytes(size?: number) {
  if (!size) return "-"
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

export function EndpointMonitor({
  endpoints,
  onAddEndpoint,
  onDeleteEndpoint,
  onScanAll,
  onScanOne,
  isScanning,
  scanningId,
}: EndpointMonitorProps) {
  const [newEndpoint, setNewEndpoint] = useState("")
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint | null>(null)
  const [resultDialogOpen, setResultDialogOpen] = useState(false)

  const handleAddEndpoint = () => {
    if (!newEndpoint.trim()) return
    onAddEndpoint(newEndpoint.trim())
    setNewEndpoint("")
  }

  const getStatusBadge = (endpoint: Endpoint) => {
    if (endpoint.error) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-950/50 text-red-400 text-sm font-medium border border-red-900/50">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          FETCH ERROR
        </span>
      )
    }

    switch (endpoint.status) {
      case "safe":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-950/50 text-emerald-400 text-sm font-medium border border-emerald-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            HTML AMAN
          </span>
        )
      case "review":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-950/50 text-amber-400 text-sm font-medium border border-amber-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            PERLU TINJAU
          </span>
        )
      case "detected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-950/50 text-red-400 text-sm font-medium border border-red-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            TERINDIKASI
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-muted text-muted-foreground text-sm font-medium border border-border">
            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
            BELUM FETCH
          </span>
        )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex gap-2">
          <Input
            placeholder="Tambah endpoint baru, contoh: jurnal.undip.ac.id atau https://jurnal.undip.ac.id/"
            value={newEndpoint}
            onChange={(e) => setNewEndpoint(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddEndpoint()}
            className="bg-card border-border"
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAddEndpoint} variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            Tambah Endpoint
          </Button>
          <Button
            onClick={onScanAll}
            disabled={isScanning}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Search className={cn("w-4 h-4", isScanning && "animate-spin")} />
            {isScanning ? "Fetching HTML..." : "Fetch Semua HTML"}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID Log</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">URL Endpoint</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Hasil HTML Fetch</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title / Metadata</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {endpoints.map((endpoint) => (
                <tr key={endpoint.id} className="bg-card hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-4 text-sm text-muted-foreground">{endpoint.id}</td>
                  <td className="px-4 py-4">
                    <a
                      href={toHref(endpoint.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline flex items-center gap-1"
                    >
                      {endpoint.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {endpoint.finalUrl && endpoint.finalUrl !== toHref(endpoint.url) && (
                      <p className="mt-1 text-xs text-muted-foreground break-all">Final: {endpoint.finalUrl}</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(endpoint)}
                        {typeof endpoint.totalResults === "number" && endpoint.totalResults > 0 && (
                          <span className="text-xs text-muted-foreground">({endpoint.totalResults} keyword match)</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {endpoint.httpStatus && <span>HTTP {endpoint.httpStatus}</span>}
                        {endpoint.responseTimeMs && <span>{endpoint.responseTimeMs} ms</span>}
                        {endpoint.htmlSize && <span>{formatBytes(endpoint.htmlSize)}</span>}
                      </div>
                      {endpoint.error && <p className="text-xs text-red-400 max-w-md break-all">{endpoint.error}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-4 max-w-md">
                    <p className="text-sm text-foreground line-clamp-2">{endpoint.pageTitle || "Belum difetch"}</p>
                    {endpoint.lastScan && (
                      <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(endpoint.lastScan).toLocaleString("id-ID")}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        disabled={isScanning || scanningId === endpoint.id}
                        onClick={() => onScanOne(endpoint.id)}
                      >
                        <FileText className={cn("w-3 h-3", scanningId === endpoint.id && "animate-pulse")} />
                        Fetch
                      </Button>

                      {(endpoint.scanResults || endpoint.pageTitle || endpoint.error) && (
                        <Dialog open={resultDialogOpen && selectedEndpoint?.id === endpoint.id} onOpenChange={(open) => {
                          setResultDialogOpen(open)
                          if (!open) setSelectedEndpoint(null)
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
                              onClick={() => setSelectedEndpoint(endpoint)}
                            >
                              <Eye className="w-3 h-3" />
                              Detail
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[85vh] overflow-auto bg-card border-border">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-3">
                                {endpoint.error ? (
                                  <AlertTriangle className="w-5 h-5 text-red-500" />
                                ) : endpoint.status === "detected" ? (
                                  <ShieldAlert className="w-5 h-5 text-red-500" />
                                ) : endpoint.status === "review" ? (
                                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                                ) : (
                                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                                )}
                                <span>Detail HTML Fetch: {endpoint.url}</span>
                              </DialogTitle>
                            </DialogHeader>

                            <div className="space-y-4">
                              <div className="grid gap-3 md:grid-cols-4">
                                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                                  <p className="text-2xl font-bold text-foreground">{endpoint.httpStatus || "-"}</p>
                                  <p className="text-xs text-muted-foreground">HTTP Status</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                                  <p className="text-2xl font-bold text-foreground">{endpoint.responseTimeMs || "-"}</p>
                                  <p className="text-xs text-muted-foreground">Response ms</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                                  <p className="text-2xl font-bold text-foreground">{formatBytes(endpoint.htmlSize)}</p>
                                  <p className="text-xs text-muted-foreground">Ukuran HTML</p>
                                </div>
                                <div className="p-4 rounded-lg bg-muted/30 border border-border">
                                  <p className="text-2xl font-bold text-foreground">{endpoint.totalResults || 0}</p>
                                  <p className="text-xs text-muted-foreground">Keyword Match</p>
                                </div>
                              </div>

                              <div className="p-4 rounded-lg bg-muted/30 border border-border space-y-2">
                                <p className="text-sm font-medium text-foreground">Title</p>
                                <p className="text-sm text-muted-foreground break-words">{endpoint.pageTitle || "-"}</p>
                                <p className="text-sm font-medium text-foreground pt-2">Meta Description</p>
                                <p className="text-sm text-muted-foreground break-words">{endpoint.metaDescription || "-"}</p>
                                <p className="text-sm font-medium text-foreground pt-2">Final URL</p>
                                <p className="text-sm text-muted-foreground break-all">{endpoint.finalUrl || "-"}</p>
                              </div>

                              {endpoint.error && (
                                <div className="p-4 rounded-lg bg-red-950/20 border border-red-900/30">
                                  <p className="text-sm font-medium text-red-400">Fetch error</p>
                                  <p className="mt-1 text-sm text-red-300 break-all">{endpoint.error}</p>
                                </div>
                              )}

                              {endpoint.scanResults && endpoint.scanResults.length > 0 ? (
                                <div className="space-y-3">
                                  <p className="text-sm font-medium text-foreground">Keyword terdeteksi dari HTML:</p>
                                  {endpoint.scanResults.map((result, index) => (
                                    <div key={index} className="p-4 rounded-lg bg-red-950/20 border border-red-900/30">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="font-mono text-sm font-bold text-red-400">&quot;{result.keyword}&quot;</span>
                                        <span className="text-xs px-2 py-1 rounded bg-red-900/50 text-red-300">{result.count}x ditemukan</span>
                                      </div>
                                      {result.context && result.context.length > 0 && (
                                        <div className="mt-2 space-y-2">
                                          <p className="text-xs text-muted-foreground">Konteks HTML/text:</p>
                                          {result.context.map((ctx, ctxIndex) => (
                                            <p key={ctxIndex} className="text-xs text-muted-foreground bg-background/50 p-2 rounded font-mono break-all">
                                              {ctx}
                                            </p>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : !endpoint.error ? (
                                <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-sm text-emerald-300">
                                  Tidak ditemukan keyword indikator pada HTML yang berhasil di-fetch.
                                </div>
                              ) : null}
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDeleteEndpoint(endpoint.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {endpoints.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          Belum ada endpoint. Tambahkan endpoint untuk memulai HTML fetching.
        </div>
      )}
    </div>
  )
}
