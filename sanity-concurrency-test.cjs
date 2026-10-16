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

async function testRequest(number) {
  const start = Date.now();

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000),
    });

    const body = await response.json();

    console.log(
      `Request ${number}: HTTP ${response.status}, ${Date.now() - start}ms, ` +
      `result: ${response.ok && !body.error ? "OK" : "API ERROR"}`
    );

    if (!response.ok || body.error) {
      console.log(JSON.stringify(body).slice(0, 400));
    }
  } catch (error) {
    console.log(
      `Request ${number}: FAILED after ${Date.now() - start}ms`,
      error.cause?.code || error.message
    );
  }
}

(async () => {
  console.log("Starting 10 simultaneous Sanity requests...");
  await Promise.all(
    Array.from({ length: 10 }, (_, i) => testRequest(i + 1))
  );
})();
