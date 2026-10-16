import { NextRequest, NextResponse } from 'next/server'

const SITE_URL = 'https://www.mamasure.com'
const INDEXNOW_ENDPOINT = 'https://www.bing.com/indexnow'

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json()

    if (
      !body ||
      typeof body !== 'object' ||
      !('urls' in body) ||
      !Array.isArray(body.urls) ||
      body.urls.length === 0
    ) {
      return NextResponse.json(
        { error: 'Invalid request: urls must be a non-empty array' },
        { status: 400 }
      )
    }

    const urls: unknown[] = body.urls

    // Validate the IndexNow API key.
    const key = process.env.INDEXNOW_KEY

    if (!key) {
      return NextResponse.json(
        { error: 'IndexNow key not configured' },
        { status: 500 }
      )
    }

    // Normalize and validate URLs before submission.
    const normalizedUrls: string[] = []

    for (const value of urls) {
      if (typeof value !== 'string' || !value.trim()) {
        return NextResponse.json(
          { error: 'Every URL must be a non-empty string' },
          { status: 400 }
        )
      }

      let parsedUrl: URL

      try {
        parsedUrl = new URL(value, SITE_URL)
      } catch {
        return NextResponse.json(
          { error: `Invalid URL: ${value}` },
          { status: 400 }
        )
      }

      // Only submit public URLs belonging to this website.
      if (
        parsedUrl.protocol !== 'https:' ||
        parsedUrl.hostname !== 'www.mamasure.com' ||
        parsedUrl.port !== '' ||
        parsedUrl.username !== '' ||
        parsedUrl.password !== ''
      ) {
        return NextResponse.json(
          { error: `URL must belong to ${SITE_URL}: ${value}` },
          { status: 400 }
        )
      }

      // Remove fragments because they are not separate indexable pages.
      parsedUrl.hash = ''

      normalizedUrls.push(parsedUrl.toString())
    }

    // Remove duplicate URLs.
    const uniqueUrls = [...new Set(normalizedUrls)]

    const payload = {
      host: 'www.mamasure.com',
      key,
      urlList: uniqueUrls,
    }

    // Submit URLs to Bing IndexNow.
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    })

    // Bing may return an empty response body.
    const responseText = await response.text()

    if (!response.ok) {
      console.error('IndexNow submission failed:', {
        status: response.status,
        details: responseText,
      })

      return NextResponse.json(
        {
          error: 'Failed to submit URLs to IndexNow',
          details: responseText || response.statusText,
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      message: 'URLs submitted to IndexNow successfully',
      submitted: uniqueUrls.length,
      urls: uniqueUrls,
      bingStatus: response.status,
    })
  } catch (error) {
    console.error('IndexNow API error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}