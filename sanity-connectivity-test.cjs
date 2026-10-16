const slug =
  "preparing-for-a-baby-is-more-than-buying-baby-clothes-the-financial-side-of-maternal-health";

const query = `*[_type == "post" && slug.current == $slug][0]{
  title,
  "text": pt::text(body),
  mainImage,
  "publishedAt": coalesce(publishedAt, _createdAt),
  _updatedAt,
  seoTitle,
  seoDescription,
  author->{name}
}`;

const url = new URL(
  "https://mv9fr13v.api.sanity.io/v2024-01-01/data/query/production"
);

url.searchParams.set("query", query);
url.searchParams.set("$slug", JSON.stringify(slug));

(async () => {
  for (let i = 1; i <= 3; i++) {
    const start = Date.now();

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(20000),
      });

      const body = await response.text();

      console.log(
        `Attempt ${i}: HTTP ${response.status}, ${Date.now() - start}ms`
      );
      console.log(body.slice(0, 250));
    } catch (error) {
      console.log(
        `Attempt ${i} failed after ${Date.now() - start}ms`,
        error.cause?.code || error.message
      );
    }

    if (i < 3) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
})();
