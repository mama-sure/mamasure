import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { PortableText } from '@portabletext/react'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

const BASE_URL = 'https://www.mamasure.com'
const REVALIDATE_SECONDS = 60
const DEFAULT_DESCRIPTION = 'Read the latest insights from MamaSure.'
const DISPLAY_TIME_ZONE = 'Africa/Nairobi'

type Props = {
  params: Promise<{ slug: string }>
}

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface SanityChild {
  text?: string
}

interface SanityBlock {
  _key?: string
  _type: string
  style?: string
  children?: SanityChild[]
}

interface Author {
  name: string
  // Direct CDN url of the author photo, resolved in GROQ (image.asset->url)
  imageUrl?: string
  // Raw Sanity image object, used only as a fallback
  image?: Parameters<typeof urlFor>[0]
  slug?: { current: string }
  // Rich text (Portable Text blocks) in Sanity's default schema, but plain
  // strings are supported too.
  bio?: string | SanityBlock[]
  linkedin?: string
  instagram?: string
}

interface Post {
  _id: string
  title: string
  slug: { current: string }
  mainImage?: Parameters<typeof urlFor>[0]
  publishedAt?: string
  _updatedAt?: string
  body?: SanityBlock[]
  seoTitle?: string
  seoDescription?: string
  author?: Author
}

interface Heading {
  key?: string
  text: string
  level: string
  id: string
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

// Safely extract plain text from React children (strings, arrays, elements).
function getText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getText).join('')
  if (React.isValidElement(node)) {
    return getText((node.props as { children?: React.ReactNode }).children)
  }
  return ''
}

// Build a clean ~155 character meta description from the post's plain text.
function buildExcerpt(text?: string, maxLength = 155) {
  if (!text) return undefined
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return undefined
  if (clean.length <= maxLength) return clean
  return clean.slice(0, maxLength).trimEnd() + '…'
}

// Builds the table of contents. Duplicate heading text gets a numeric suffix
// so every id is unique and every TOC link lands on the right heading.
function buildHeadings(body?: SanityBlock[]): Heading[] {
  if (!body) return []
  const seen = new Map<string, number>()

  return body
    .filter(
      (block) =>
        block._type === 'block' && block.style && ['h2', 'h3'].includes(block.style)
    )
    .map((block) => {
      const text = block.children?.map((c) => c.text || '').join('') || ''
      const base = slugify(text) || 'section'
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      return {
        key: block._key,
        text,
        level: block.style as string,
        id: count === 0 ? base : `${base}-${count}`,
      }
    })
}

// Accepts a full URL or just a handle and always returns a valid https URL.
function normalizeSocialUrl(value: string | undefined, base: string) {
  if (!value) return undefined
  const v = value.trim()
  if (!v) return undefined
  if (/^https?:\/\//i.test(v)) return v
  if (v.includes('.')) return `https://${v.replace(/^\/+/, '')}`
  return `${base}${v.replace(/^@/, '')}`
}

// e.g. "August 25, 2026"
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: DISPLAY_TIME_ZONE,
  })
}

// Sanity "date" fields are date-only (e.g. 2026-08-25) and carry no time.
function hasTime(date: string) {
  return date.length > 10
}

// e.g. "09:23 PM"
function formatTime(date: string) {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: DISPLAY_TIME_ZONE,
  })
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')
}

// Resolves the best available author photo url at 2x resolution.
function getAuthorImageSrc(author: Author, size: number) {
  const px = size * 2
  if (author.imageUrl) {
    const sep = author.imageUrl.includes('?') ? '&' : '?'
    return `${author.imageUrl}${sep}w=${px}&h=${px}&fit=crop&auto=format`
  }
  if (author.image) {
    try {
      return urlFor(author.image).width(px).height(px).fit('crop').url()
    } catch {
      return undefined
    }
  }
  return undefined
}

/* -------------------------------------------------------------------------- */
/*  Small UI pieces                                                           */
/* -------------------------------------------------------------------------- */

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

// Strictly LinkedIn + Instagram. Renders nothing if neither is set.
function SocialLinks({ author }: { author: Author }) {
  const linkedin = normalizeSocialUrl(author.linkedin, 'https://www.linkedin.com/in/')
  const instagram = normalizeSocialUrl(author.instagram, 'https://www.instagram.com/')
  if (!linkedin && !instagram) return null

  const base =
    'inline-flex h-8 w-8 items-center justify-center rounded-full transition'

  return (
    <div className="flex items-center gap-2">
      {linkedin && (
        <a
          href={linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${author.name} on LinkedIn`}
          title="LinkedIn"
          className={`${base} bg-sky-100 text-sky-700 hover:bg-sky-600 hover:text-white`}
        >
          <LinkedInIcon />
        </a>
      )}
      {instagram && (
        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${author.name} on Instagram`}
          title="Instagram"
          className={`${base} bg-pink-100 text-pink-600 hover:bg-pink-600 hover:text-white`}
        >
          <InstagramIcon />
        </a>
      )}
    </div>
  )
}

// Circular author photo from Sanity, with an initials fallback when there is
// no image. `unoptimized` loads straight from the Sanity CDN, so it does not
// depend on the Next.js image optimizer or remotePatterns config.
function AuthorAvatar({ author, size }: { author: Author; size: number }) {
  const src = getAuthorImageSrc(author, size)

  if (src) {
    return (
      <Image
        src={src}
        alt={`${author.name}'s photo`}
        width={size}
        height={size}
        unoptimized
        className="shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm"
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700 ring-2 ring-white shadow-sm"
      style={{ width: size, height: size, fontSize: size / 3 }}
      aria-hidden="true"
    >
      {getInitials(author.name)}
    </div>
  )
}

// Byline: photo, name, "Author" label, LinkedIn + Instagram, then date and time.
function Byline({
  author,
  publishedAt,
  authorHref,
}: {
  author: Author
  publishedAt?: string
  authorHref?: string
}) {
  const avatar = <AuthorAvatar author={author} size={56} />

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 border-y border-gray-100 py-4">
      <div className="flex items-center gap-3">
        {authorHref ? (
          <Link href={authorHref} aria-label={`More from ${author.name}`}>
            {avatar}
          </Link>
        ) : (
          avatar
        )}

        <div className="leading-tight">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {authorHref ? (
              <Link
                href={authorHref}
                className="text-base font-bold text-slate-800 hover:text-purple-700"
              >
                {author.name}
              </Link>
            ) : (
              <p className="text-base font-bold text-slate-800">{author.name}</p>
            )}
            <SocialLinks author={author} />
          </div>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Author
          </p>
        </div>
      </div>

      {publishedAt && (
        <>
          <div className="hidden h-10 w-px bg-gray-200 sm:block" aria-hidden="true" />
          <time dateTime={publishedAt} className="block leading-tight">
            <span className="block text-sm font-bold text-slate-800">
              {formatDate(publishedAt)}
            </span>
            {hasTime(publishedAt) && (
              <span className="mt-1 block text-xs font-medium text-slate-400">
                {formatTime(publishedAt)}
              </span>
            )}
          </time>
        </>
      )}
    </div>
  )
}

// Renders the author bio whether it is a plain string or Portable Text blocks.
function AuthorBio({ bio }: { bio?: string | SanityBlock[] }) {
  if (!bio) return null

  // Plain string bio
  if (typeof bio === 'string') {
    return <p className="mt-1 text-sm text-gray-600">{bio}</p>
  }

  // Rich text bio (array of Portable Text blocks)
  if (Array.isArray(bio) && bio.length > 0) {
    return (
      <div className="mt-1 text-sm text-gray-600 [&_p]:m-0 [&_p+p]:mt-2">
        <PortableText value={bio as Parameters<typeof PortableText>[0]['value']} />
      </div>
    )
  }

  return null
}

function TableOfContents({ headings }: { headings: Heading[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {headings.map((h, index) => (
        <li key={`${h.id}-${index}`} className={h.level === 'h3' ? 'pl-4' : ''}>
          <a
            href={`#${h.id}`}
            className="block border-l-2 border-transparent py-0.5 pl-3 font-medium text-gray-600 transition hover:border-purple-600 hover:text-purple-800"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  )
}

/* -------------------------------------------------------------------------- */
/*  Static generation                                                         */
/* -------------------------------------------------------------------------- */

// export async function generateStaticParams() {
//   const slugs = await client.fetch<{ slug: string }[]>(
//     `*[_type == "post" && defined(slug.current)]{ "slug": slug.current }`
//   )
//   return slugs.map(({ slug }) => ({ slug }))
// }

/* -------------------------------------------------------------------------- */
/*  Metadata                                                                  */
/* -------------------------------------------------------------------------- */

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  const query = `*[_type == "post" && slug.current == $slug][0]{
    title,
    "text": pt::text(body),
    mainImage,
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt,
    seoTitle,
    seoDescription,
    author->{ name }
  }`

  const post = await client.fetch(
    query,
    { slug },
    { next: { revalidate: REVALIDATE_SECONDS } }
  )

  if (!post) {
    return {
      title: 'Post Not Found | MamaSure',
      robots: { index: false, follow: false },
    }
  }

  const title = post.seoTitle ? `${post.seoTitle} | MamaSure` : `${post.title} | MamaSure`
  const description = post.seoDescription || buildExcerpt(post.text) || DEFAULT_DESCRIPTION
  const canonical = `${BASE_URL}/blog/${slug}`

  const imageUrl = post.mainImage
    ? urlFor(post.mainImage).width(1200).height(630).fit('crop').url()
    : undefined

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: post.seoTitle || post.title,
      description,
      type: 'article',
      url: canonical,
      siteName: 'MamaSure',
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt || post.publishedAt,
      authors: post.author?.name ? [post.author.name] : undefined,
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: post.seoTitle || post.title }]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  }
}

/* -------------------------------------------------------------------------- */
/*  Data fetching                                                             */
/* -------------------------------------------------------------------------- */

async function getPostAndRelated(slug: string) {
  // `"imageUrl": image.asset->url` resolves the author photo to a direct
  // Sanity CDN url, so the photo always renders.
  const postQuery = `*[_type == "post" && slug.current == $slug][0]{
    _id,
    title,
    slug,
    mainImage,
    "publishedAt": coalesce(publishedAt, _createdAt),
    _updatedAt,
    body,
    seoTitle,
    seoDescription,
    author->{
      name,
      bio,
      linkedin,
      instagram,
      image,
      "imageUrl": image.asset->url,
      slug
    }
  }`

  const post: Post | null = await client.fetch(
    postQuery,
    { slug },
    { next: { revalidate: REVALIDATE_SECONDS } }
  )

  if (!post) {
    return { post: null, relatedPosts: [] as Post[], nextPost: null as Post | null }
  }

  // _id is required: it is used as the React key in the "Read More" list.
  const relatedQuery = `*[_type == "post" && slug.current != $slug] | order(coalesce(publishedAt, _createdAt) desc)[0...3]{
    _id,
    title,
    slug,
    "publishedAt": coalesce(publishedAt, _createdAt),
    author->{ name }
  }`

  const nextQuery = post.publishedAt
    ? `*[_type == "post" && slug.current != $slug && coalesce(publishedAt, _createdAt) < $publishedAt] | order(coalesce(publishedAt, _createdAt) desc)[0]{
        title,
        slug
      }`
    : `*[_type == "post" && slug.current != $slug] | order(coalesce(publishedAt, _createdAt) desc)[0]{
        title,
        slug
      }`

  const [relatedPosts, nextPost] = await Promise.all([
    client.fetch<Post[]>(relatedQuery, { slug }, { next: { revalidate: REVALIDATE_SECONDS } }),
    client.fetch<Post | null>(
      nextQuery,
      { slug, publishedAt: post.publishedAt ?? '' },
      { next: { revalidate: REVALIDATE_SECONDS } }
    ),
  ])

  return { post, relatedPosts, nextPost }
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default async function SinglePostPage({ params }: Props) {
  const { slug } = await params
  const { post, relatedPosts, nextPost } = await getPostAndRelated(slug)

  if (!post) {
    notFound()
  }

  const headings = buildHeadings(post.body)
  const idByKey = Object.fromEntries(
    headings.filter((h) => h.key).map((h) => [h.key as string, h.id])
  )

  const makeHeading =
    (Tag: 'h2' | 'h3', className: string) => {
      function PortableTextHeading({
        children,
        value,
      }: {
        children?: React.ReactNode
        value?: { _key?: string }
      }) {
        const id =
          (value?._key && idByKey[value._key]) || slugify(getText(children)) || undefined

        return (
          <Tag id={id} className={className}>
            {children}
          </Tag>
        )
      }
      return PortableTextHeading
    }

  const portableTextComponents = {
    block: {
      h2: makeHeading(
        'h2',
        'scroll-mt-24 text-xl sm:text-2xl font-bold text-gray-900 mt-8 sm:mt-10 mb-3 sm:mb-4'
      ),
      h3: makeHeading(
        'h3',
        'scroll-mt-24 text-lg sm:text-xl font-semibold text-gray-900 mt-6 sm:mt-8 mb-2 sm:mb-3'
      ),
    },
  }

  const author = post.author
  const authorLinkedin = normalizeSocialUrl(author?.linkedin, 'https://www.linkedin.com/in/')
  const authorInstagram = normalizeSocialUrl(author?.instagram, 'https://www.instagram.com/')
  const authorSameAs = [authorLinkedin, authorInstagram].filter(Boolean) as string[]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.seoTitle || post.title,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt || post.publishedAt,
    author: author?.name
      ? {
        '@type': 'Person',
        name: author.name,
        ...(author.imageUrl && { image: author.imageUrl }),
        ...(authorSameAs.length > 0 && { sameAs: authorSameAs }),
      }
      : undefined,
    image: post.mainImage ? urlFor(post.mainImage).url() : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'MamaSure',
      url: BASE_URL,
    },
    mainEntityOfPage: `${BASE_URL}/blog/${slug}`,
  }

  const authorHref = author?.slug?.current ? `/authors/${author.slug.current}` : undefined

  return (
    <div className="bg-white pt-20 sm:pt-28 pb-16 sm:pb-20 text-gray-900 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Back to Blog */}
        <div className="mx-auto mb-6 sm:mb-8 max-w-3xl lg:max-w-none">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-purple-700 hover:text-purple-900 transition-colors"
          >
            &larr; Back to Blog
          </Link>
        </div>

        {/* Post Header */}
        <header className="mx-auto mb-8 sm:mb-10 max-w-3xl text-left">
          <span className="inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
            MamaSure Resource
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
            {post.title}
          </h1>

          {/* Byline: author photo, name, LinkedIn + Instagram, date + time */}
          {author?.name && (
            <Byline author={author} publishedAt={post.publishedAt} authorHref={authorHref} />
          )}

          {/* Date only, when there is no author */}
          {!author?.name && post.publishedAt && (
            <p className="mt-4 text-sm text-gray-500">
              Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </p>
          )}
        </header>

        {/* Featured Image */}
        {post.mainImage && (
          <div className="relative mx-auto mb-8 sm:mb-12 h-60 sm:h-[450px] w-full max-w-4xl overflow-hidden rounded-xl sm:rounded-2xl border border-gray-100 shadow-sm">
            <Image
              src={urlFor(post.mainImage).url()}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 900px"
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content + sticky Table of Contents */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
          <article className="mx-auto w-full max-w-3xl lg:mx-0">
            {/* Mobile / tablet TOC */}
            {headings.length > 0 && (
              <details
                open
                className="mb-8 rounded-xl border border-purple-100 bg-purple-50/50 p-4 lg:hidden"
              >
                <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-purple-800">
                  Table of Contents
                </summary>
                <div className="mt-3">
                  <TableOfContents headings={headings} />
                </div>
              </details>
            )}

            {/* Body */}
            <div className="prose prose-base sm:prose-lg prose-purple max-w-none text-gray-700">
              {post.body && (
                <PortableText value={post.body} components={portableTextComponents} />
              )}
            </div>

            {/* About the author */}
            {author?.name && (
              <section
                aria-label="About the author"
                className="mt-12 sm:mt-16 flex flex-col gap-4 rounded-2xl border border-purple-100 bg-purple-50/40 p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <AuthorAvatar author={author} size={72} />
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
                    About the author
                  </p>
                  <p className="mt-1 text-lg font-bold text-gray-900">{author.name}</p>
                  <AuthorBio bio={author.bio} />
                  <div className="mt-3">
                    <SocialLinks author={author} />
                  </div>
                </div>
              </section>
            )}

            {/* Next Post */}
            {nextPost && (
              <div className="mt-10 sm:mt-12 border-y border-gray-100 py-4 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Next Article
                </span>
                <Link
                  href={`/blog/${nextPost.slug.current}`}
                  className="text-sm sm:text-base font-bold text-purple-700 hover:text-purple-900 hover:underline line-clamp-1"
                >
                  {nextPost.title} &rarr;
                </Link>
              </div>
            )}
          </article>

          {/* Desktop sticky TOC */}
          {headings.length > 0 && (
            <aside className="hidden lg:block">
              <nav
                aria-label="Table of contents"
                className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-xl border border-purple-100 bg-purple-50/50 p-5"
              >
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-purple-800">
                  Table of Contents
                </h2>
                <TableOfContents headings={headings} />
              </nav>
            </aside>
          )}
        </div>

        {/* Read More */}
        {relatedPosts.length > 0 && (
          <section className="mx-auto mt-12 sm:mt-16 max-w-3xl lg:max-w-none">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-6">
              Read More
            </h2>

            <div className="divide-y divide-gray-100">
              {relatedPosts.map((rel: Post) => (
                <article
                  key={rel._id}
                  className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <Link
                      href={`/blog/${rel.slug.current}`}
                      className="text-base sm:text-lg font-bold text-gray-900 hover:text-purple-700 transition line-clamp-2"
                    >
                      {rel.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-1">
                      {rel.author?.name ? `By ${rel.author.name} • ` : ''}
                      {rel.publishedAt ? formatDate(rel.publishedAt) : 'Recent'}
                    </p>
                  </div>
                  <Link
                    href={`/blog/${rel.slug.current}`}
                    className="text-xs font-semibold text-purple-700 hover:underline shrink-0 self-start sm:self-auto mt-1 sm:mt-0"
                  >
                    Read article &rarr;
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}