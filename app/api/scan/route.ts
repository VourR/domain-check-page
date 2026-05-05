import { NextRequest, NextResponse } from "next/server"
import { JUDOL_KEYWORDS, DEFACE_KEYWORDS } from "@/lib/security-keywords"

interface ScanResult {
  keyword: string
  count: number
  context: string[]
}

function normalizeEndpoint(endpoint: string): string {
  const trimmed = endpoint.trim()
  if (!trimmed) throw new Error("Endpoint kosong")
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function extractTitle(html: string): string {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() || "-"
}

function extractDescription(html: string): string {
  return (
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i)?.[1]?.trim() ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i)?.[1]?.trim() ||
    "-"
  )
}

function extractContext(text: string, keyword: string, maxContexts = 3): string[] {
  const contexts: string[] = []
  const lowerText = text.toLowerCase()
  const lowerKeyword = keyword.toLowerCase()
  let startIndex = 0

  while (contexts.length < maxContexts) {
    const index = lowerText.indexOf(lowerKeyword, startIndex)
    if (index === -1) break

    const start = Math.max(0, index - 70)
    const end = Math.min(text.length, index + keyword.length + 70)
    const context = text.slice(start, end).replace(/\s+/g, " ").trim()
    contexts.push(`...${context}...`)
    startIndex = index + keyword.length
  }

  return contexts
}

function scanContent(html: string, keywords: string[]): ScanResult[] {
  const cleanText = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")

  const lowerText = cleanText.toLowerCase()

  return keywords
    .map((keyword) => {
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      const regex = new RegExp(escaped, "gi")
      const matches = lowerText.match(regex)

      return {
        keyword,
        count: matches?.length || 0,
        context: matches?.length ? extractContext(cleanText, keyword) : [],
      }
    })
    .filter((result) => result.count > 0)
    .sort((a, b) => b.count - a.count)
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now()

  try {
    const { endpoint, type = "all" } = await request.json()
    const url = normalizeEndpoint(endpoint)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)

    let response: Response
    let html = ""

    try {
      response = await fetch(url, {
        signal: controller.signal,
        redirect: "follow",
        cache: "no-store",
        headers: {
          "User-Agent": "UNDIPSecurityHTMLFetcher/1.0 (+https://undip.ac.id)",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      })
      html = await response.text()
    } finally {
      clearTimeout(timeoutId)
    }

    const keywords =
      type === "judol"
        ? JUDOL_KEYWORDS
        : type === "deface"
          ? DEFACE_KEYWORDS
          : [...JUDOL_KEYWORDS, ...DEFACE_KEYWORDS]

    const scanResults = scanContent(html, keywords)
    const totalMatches = scanResults.reduce((sum, item) => sum + item.count, 0)

    let status: "safe" | "review" | "detected" = "safe"
    if (!response.ok) status = "review"
    if (totalMatches > 0) status = totalMatches >= 5 ? "detected" : "review"

    return NextResponse.json({
      endpoint,
      requestedUrl: url,
      finalUrl: response.url,
      type,
      detected: totalMatches > 0,
      status,
      httpStatus: response.status,
      ok: response.ok,
      pageTitle: extractTitle(html),
      metaDescription: extractDescription(html),
      htmlSize: html.length,
      responseTimeMs: Date.now() - startedAt,
      totalMatches,
      keywordsFound: scanResults.length,
      results: scanResults.slice(0, 20),
      scannedAt: new Date().toISOString(),
      method: "direct_html_fetch",
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "HTML fetch failed"
    return NextResponse.json(
      {
        detected: false,
        status: "review",
        error: message,
        responseTimeMs: Date.now() - startedAt,
        scannedAt: new Date().toISOString(),
        method: "direct_html_fetch",
      },
      { status: 200 }
    )
  }
}
