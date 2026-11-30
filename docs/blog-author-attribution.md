# Blog author attribution

This is a frontend-only change. No WordPress plugin deployment, new GraphQL
fields, user creation, or post reassignment is required.

Public bylines and author archives use PublishPress Authors (`author` taxonomy,
already exposed as `postAuthors` in WPGraphQL). WordPress `post_author` remains
the administrative content owner and is never used as a public byline fallback.
Deleted users can remain guest authors without login accounts.

The frontend queries standard author-term fields: `id`, `name`, `slug`, and
`description`. Author URLs retain `/blog/author/<slug>/`. Author pages list
posts associated with that term, independently of the post owner. Missing author
assignments omit the byline but retain dates and reading times. Multiple assigned
authors are displayed and used in Article/BlogPosting JSON-LD.

Author pages display a description only when the existing taxonomy field is
populated. PublishPress may store bios in separate term metadata that this field
does not expose. This implementation does not query author photos, job titles,
company names, or social links, so those details are omitted for all authors.
It does not recreate metadata from deleted user accounts.

## Verification and deployment

1. Run `node gatsby-sites/www/tests/blog-authors.cjs` from the repository root.
2. Run a clean Gatsby build (`gatsby clean`, then `npm run build` in
   `gatsby-sites/www`) using the existing WordPress endpoint and inspect the
   deployment preview before production.
3. Check an Alex Ross post, a genuine Cailyn post, a multi-author post, blog and
   category cards, `/blog/author/aross/`, and `/blog/author/cmichaan/`. Author pages
   should list taxonomy-assigned posts, not every post owned by that login.
   Inspect Article/BlogPosting JSON-LD attribution as well as visible names.

Local regression checks cover guest and multiple authors, missing assignments,
owner exclusion, rendered cards/bylines, author URLs, SEO attribution, and JS /
GraphQL syntax. They also ensure author selections use only the existing standard
term fields. They do not replace a build against the live WordPress schema.
During preparation, the full Gatsby build was blocked by the local environment's
"Error starting FSEvents stream"; terminal access to edit.liveperson.com also
failed DNS resolution. A successful integrated build remains required.
