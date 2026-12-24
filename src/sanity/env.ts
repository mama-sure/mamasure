export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-08-24'

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET!
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!

// Required Cloudflare / deployment environment variables for Sanity:
//   NEXT_PUBLIC_SANITY_PROJECT_ID
//   NEXT_PUBLIC_SANITY_DATASET
// When either is missing, Sanity-dependent routes (blog, sitemap) degrade to
// empty content instead of crashing the worker. Configure them in the
// Cloudflare project settings so blog content loads in production.
if (!dataset || !projectId) {
  console.warn(
    '[Sanity] NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET is missing. Sanity features are disabled until these are configured in your deployment environment.',
  )
}
