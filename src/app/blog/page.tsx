import { client } from '@/sanity/lib/client'
import BlogListClient, { Post } from './BlogListClient'

export const revalidate = 60

const BLOG_QUERY = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
  _id,
  title,
  slug,
  mainImage,
  publishedAt,
  "categories": categories[]->title,
  author->{ name, image }
}`

async function getPosts(): Promise<Post[]> {
  try {
    const result = await client.fetch<Post[]>(
      BLOG_QUERY,
      {},
      {
        next: { revalidate: 60 },
      }
    )

    if (!Array.isArray(result)) {
      console.error(
        '[Blog] Sanity returned an unexpected posts response.'
      )
      return []
    }

    // Discard malformed documents before passing them to the UI.
    return result.filter(
      (post) =>
        Boolean(post) &&
        typeof post._id === 'string' &&
        typeof post.title === 'string' &&
        typeof post.slug?.current === 'string'
    )
  } catch (error) {
    // Keep the detailed error in the build/server logs for diagnosis.
    console.error('[Blog] Failed to fetch posts from Sanity:', error)

    // Allow the page to render if Sanity is temporarily unavailable.
    return []
  }
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <div className="min-h-screen bg-slate-50 pb-16 pt-20 sm:pb-20 sm:pt-28">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
          <span className="inline-flex items-center gap-x-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
            MamaSure Insights
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            MamaSure Blog
          </h1>

          <p className="mt-3 text-base leading-6 text-gray-600 sm:mt-4 sm:text-lg sm:leading-7">
            Expert guidance, maternal health tips, and stories to support
            your journey to motherhood.
          </p>
        </header>

        <BlogListClient posts={posts} />
      </main>
    </div>
  )
}