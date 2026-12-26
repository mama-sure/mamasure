import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'

type SanityImageBuilder = {
  width: (width: number) => SanityImageBuilder
  height: (height: number) => SanityImageBuilder
  fit: (fit: string) => SanityImageBuilder
  url: () => string
}

const emptyBuilder: SanityImageBuilder = {
  width: () => emptyBuilder,
  height: () => emptyBuilder,
  fit: () => emptyBuilder,
  url: () => '',
}

let builder: ReturnType<typeof createImageUrlBuilder> | null = null

if (projectId && dataset) {
  builder = createImageUrlBuilder({ projectId, dataset })
}

// https://www.sanity.io/docs/image-url
export const urlFor = (source: SanityImageSource): SanityImageBuilder => {
  if (!builder) return emptyBuilder

  return builder.image(source) as unknown as SanityImageBuilder
}
