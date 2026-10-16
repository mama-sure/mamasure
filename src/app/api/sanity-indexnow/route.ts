import { NextRequest, NextResponse } from 'next/server'

const SITE_URL = 'https://www.mamasure.com'

export async function POST(request: NextRequest) {
  try {
    // Verify the webhook secret when configured.
    const expectedSecret = process.env.SANITY_WEBHOOK_SECRET
    const authHeader = request.headers.get('authorization')

    if (
      expectedSecret &&
      authHeader !== `Bearer ${expectedSecret}`
    ) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const sanityPayload = await request.json()

    // Extract URLs from the Sanity webhook payload.
    const urls = extractUrlsFromSanityPayload(sanityPayload)

    if (urls.length === 0) {
      return NextResponse.json(
        { message: 'No URLs to submit', submitted: 0 },
        { status: 200 }
      )
    }

    // Read the IndexNow API key.
    const key = process.env.INDEXNOW_KEY

    if (!key) {
      return NextResponse.json(
        { error: 'IndexNow key not configured' },
        { status: 500 }
      )
    }

    // Prepare the IndexNow payload.
    const indexnowPayload = {
      host: 'www.mamasure.com',
      key,
      urlList: urls,
    }

    // Submit URLs to Bing IndexNow.
    const response = await fetch('https://www.bing.com/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(indexnowPayload),
      cache: 'no-store',
    })

    // IndexNow can return an empty response body.
    const responseText = await response.text()

    if (!response.ok) {
      return NextResponse.json(
        {
          error: 'Failed to submit URLs to IndexNow',
          status: response.status,
          details: responseText || response.statusText,
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      message: 'Successfully submitted URLs to IndexNow',
      submitted: urls.length,
      urls,
      bingStatus: response.status,
    })
  } catch (error) {
    console.error('Sanity IndexNow webhook error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Extract public website URLs from Sanity webhook payloads.
 */
function extractUrlsFromSanityPayload(payload: unknown): string[] {
  const urls = new Set<string>()

  if (!payload || typeof payload !== 'object') {
    return []
  }

  const data = payload as Record<string, unknown>

  // Support common Sanity webhook payload structures.
  const documents: unknown[] = Array.isArray(data.documents)
    ? data.documents
    : Array.isArray(payload)
      ? payload
      : data.result && typeof data.result === 'object'
        ? [data.result]
        : data.document && typeof data.document === 'object'
          ? [data.document]
          : [payload]

  for (const item of documents) {
    if (!item || typeof item !== 'object') {
      continue
    }

    const doc = item as {
      _type?: string
      slug?: { current?: string }
    }

    const slug = doc.slug?.current

    if (!slug) {
      continue
    }

    const safeSlug = slug
      .split('/')
      .filter(Boolean)
      .map((segment) => encodeURIComponent(segment))
      .join('/')

    switch (doc._type) {
      case 'post':
        urls.add(`${SITE_URL}/blog/${safeSlug}`)
        break

      case 'page':
        urls.add(`${SITE_URL}/${safeSlug}`)
        break

      case 'author':
        urls.add(`${SITE_URL}/authors/${safeSlug}`)
        break

      default:
        // Ignore unsupported document types.
        break
    }
  }

  return [...urls]
}