// PublishPress assignments are public attribution; post.author is only the content owner.
export function getBlogAuthors(post) {
  const seen = new Set();
  return (post?.postAuthors?.nodes || []).filter((author) => {
    if (!author?.name || !author?.slug || seen.has(author.slug)) return false;
    seen.add(author.slug);
    return true;
  });
}

export function authorPath(author) {
  return `/blog/author/${encodeURIComponent(author.slug)}/`;
}

export function authorSchema(raw, authors, siteUrl) {
  if (!raw) return raw;
  let schema;
  try {
    schema = JSON.parse(raw);
  } catch {
    return raw;
  }
  const people = authors.map((author) => ({
    "@type": "Person",
    name: author.name,
    url: new URL(authorPath(author), siteUrl || "https://www.liveperson.com")
      .href,
  }));
  const update = (value) => {
    if (!value || typeof value !== "object") return;
    const types = [].concat(value["@type"] || []);
    if (
      types.some((type) =>
        ["Article", "BlogPosting", "NewsArticle", "TechArticle"].includes(type)
      )
    ) {
      if (people.length) value.author = people;
      else delete value.author;
    }
    Object.values(value).forEach((child) => {
      if (Array.isArray(child)) child.forEach(update);
      else if (child && typeof child === "object") update(child);
    });
  };
  update(schema);
  return JSON.stringify(schema);
}
