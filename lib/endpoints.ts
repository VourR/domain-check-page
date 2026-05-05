export interface ScanResult {
  keyword: string
  count: number
  context: string[]
}

export interface Endpoint {
  id: string
  url: string
  status: "safe" | "review" | "detected"
  lastChecked?: Date
  lastScan?: string
  scanResults?: ScanResult[]
  totalResults?: number
  httpStatus?: number
  pageTitle?: string
  metaDescription?: string
  finalUrl?: string
  htmlSize?: number
  responseTimeMs?: number
  error?: string
}

export const defaultEndpoints: Endpoint[] = [
  { id: "#01", url: "undip.ac.id", status: "review" },
  { id: "#02", url: "fisip.undip.ac.id", status: "review" },
  { id: "#03", url: "ft.undip.ac.id", status: "review" },
  { id: "#04", url: "fk.undip.ac.id", status: "review" },
  { id: "#05", url: "feb.undip.ac.id", status: "review" },
  { id: "#06", url: "fh.undip.ac.id", status: "review" },
  { id: "#07", url: "fpik.undip.ac.id", status: "review" },
  { id: "#08", url: "fib.undip.ac.id", status: "review" },
  { id: "#09", url: "fsm.undip.ac.id", status: "review" },
  { id: "#10", url: "fpp.undip.ac.id", status: "review" },
  { id: "#11", url: "fkm.undip.ac.id", status: "review" },
]
