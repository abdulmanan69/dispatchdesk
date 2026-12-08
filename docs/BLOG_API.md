# Blog API

The blog at `https://dispatchdeskcrm.com/blog` is served from the database. Posts can be written, scheduled, published, renamed and archived through this API, with no code change or deploy.

## Get a key

1. Sign in as an administrator. Open **Admin**, then **Content**, then **Blog**.
2. Under **Blog API keys**, name the key (for example "Content assistant") and click **Create key**.
3. Copy the key. It starts with `ddb_` and is shown only once.

Only a SHA-256 hash of the key is stored. A key can reach the blog endpoints below and nothing else in DispatchDesk: no users, carriers, billing or settings. It cannot create or revoke keys. Revoke a key in the same place; it stops working at once.

Send the key in every request:

```
Authorization: Bearer ddb_...
```

Requests with a key need no cookie and no CSRF header. A signed-in administrator can call the same endpoints from the browser with the usual session and `X-CSRF-Token` header.

## Endpoints

Base: `https://dispatchdeskcrm.com/api/blog-admin`

| Method | Path | What it does |
|---|---|---|
| GET | `/meta` | Today's date (UTC), categories, authors, product areas for `features`, the Markdown rules |
| GET | `/posts` | Posts, newest first. `?status=draft`, `published` or `archived` |
| GET | `/posts/{slug}` | One post, with its Markdown body |
| POST | `/preview` | Check and render a post without saving: `{ problems, warnings, html, words }` |
| POST | `/posts` | Create a post. 201 with `{ post, warnings }`. 409 if the slug is taken |
| PATCH | `/posts/{slug}` | Change any fields. Changing `slug` makes the old URL answer 301 to the new one |
| POST | `/posts/{slug}/publish` | Publish now, or `{ "date": "YYYY-MM-DD" }`. A future date schedules it |
| POST | `/posts/{slug}/unpublish` | Back to draft |
| DELETE | `/posts/{slug}` | Archive: the URL answers 404 and the post leaves every list |
| POST | `/posts/{slug}/restore` | Bring an archived post back as a draft |
| PUT | `/posts/{slug}/cover` | Upload the cover: `{ "webp": "<base64>", "jpeg": "<base64>" }`, 1200x630, under 900 KB each |
| DELETE | `/posts/{slug}/cover` | Remove the uploaded cover (the category cover is used) |

Keys (administrator session only): `GET /keys`, `POST /keys {"name"}`, `DELETE /keys/{id}`.

Errors come back as `{ "error": "..." }` with status 400 (invalid fields, all problems listed), 401 (no or bad key), 403, 404 or 409.

## Post fields

| Field | Required | Notes |
|---|---|---|
| `title` | yes | The H1. Up to 140 characters |
| `slug` | no | Lowercase words joined by hyphens. Made from the title when left out. Never put a date in it |
| `metaTitle` | no | Shorter `<title>` for Google when the title is over about 55 characters |
| `metaDescription` | yes | 140 to 160 characters is best |
| `excerpt` | yes | 1 to 2 sentences for the blog cards |
| `body` | yes | Markdown, see below |
| `category` | yes | `dispatch-operations`, `carrier-acquisition`, `sales-and-follow-up`, `tools-and-tech`, `starting-a-dispatch-business` |
| `tags` | no | Up to 12 short strings |
| `features` | no | Product areas the post covers, from `/meta` (for example `sequences`). They feed the post's try-it box and the "From the blog" list on those feature pages |
| `author` | no | `dispatchdesk-team` (the only author for now) |
| `status` | no | `draft` (default) or `published` |
| `datePublished` | no | `YYYY-MM-DD`, UTC. Defaults to today |
| `dateModified` | no | Moves forward by itself when a live post's title, excerpt or body changes |
| `imageAlt` | no | Description of the cover image |
| `reviewNotes` | no | Private notes for the reviewer; never shown on the site |

A post is **live** when its status is `published` and `datePublished` is today or earlier (UTC). A post published with a future date is **scheduled**. It appears on the blog, in the sitemap and in the RSS feed on that day, with nothing else to do. Drafts and scheduled posts answer at their URL with `noindex` and a banner, and appear in no list.

### Markdown

- `##` and `###` headings. Never `#`: the page prints the title as the only H1.
- Paragraphs, `-` and `1.` lists (one level), `>` quotes, `**bold**`, `*italic*`, `` `code` ``.
- Links `[text](url)`. Product links (`/features/...`, `/pricing`, `/register`) count toward the internal-link check. External links are normal followed links.
- Images `![alt](https://...)`. No raw HTML: it is shown as text.
- Tables: a `| a | b |` header line, a `|---|---:|` separator line (a colon on the right aligns the column right), then one `| ... |` line per row. Wide tables scroll sideways on phones.
- A backslash prints the next character as plain text: `\*` is a literal `*`, `\|` a pipe inside a table cell.

`warnings` in each response are SEO advice and do not block saving. Examples: a long title, a description outside 120 to 160 characters, fewer than two product links, or no `features`.

## Examples

```bash
KEY=ddb_...   # from Admin > Content > Blog
API=https://dispatchdeskcrm.com/api/blog-admin

# Create a draft
curl -s -X POST "$API/posts" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d @post.json

# Publish now, or schedule
curl -s -X POST "$API/posts/how-to-find-carriers-fmcsa-census/publish" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{}'
curl -s -X POST "$API/posts/how-to-find-carriers-fmcsa-census/publish" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{"date":"2026-12-08"}'

# Fix a typo in the body
curl -s -X PATCH "$API/posts/how-to-find-carriers-fmcsa-census" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{"body":"..."}'
```

From this repo, one command sends a Markdown file with frontmatter (the same format as `server/src/content/blog/posts/*.md`):

```bash
node tools/blog-post.mjs path/to/my-post.md            # create or update, as a draft
node tools/blog-post.mjs path/to/my-post.md --cover     # also make and upload a cover
node tools/blog-post.mjs path/to/my-post.md --cover-dir covers/   # upload your own covers/<slug>.webp and .jpg (1200x630)
node tools/blog-post.mjs path/to/my-post.md --publish   # publish today
node tools/blog-post.mjs path/to/my-post.md --publish --date 2026-12-15   # schedule
```

The script reads the key from `DD_BLOG_KEY` or `~/.dispatchdesk/blog-api-key` and never prints it.

## After publishing

- Ask Google to crawl it: Search Console, URL inspection, the post URL, Request indexing. The sitemap (`/sitemap.xml`) and the feed (`/blog/rss.xml`) already include it.
- Link to it from one or two older posts (PATCH their body).

## Posts in the repo

The Markdown files in `server/src/content/blog/posts/` are imported into the database when the server starts. New files are added, and posts that were never changed through the API follow their file. Once a post is changed through the API, the API owns it and the file is ignored. A renamed slug is not imported again.
