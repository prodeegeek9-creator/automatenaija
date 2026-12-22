# automatenaija

The Automate Naija marketing site. Plain static HTML, no build step: open the
files or drop the folder on any static host (Cloudflare Pages).

```
index.html                 home page, "Canvas" template (see Homepage templates)
classic.html               the previous "Classic" home page, noindex, kept to swap back to
about.html                 about us
careers.html               careers + open application
partners.html              partner with us
contact.html               contact
editorial.html             editorial policy: how blog posts are written, reviewed and corrected
privacy.html  terms.html   legal
blog/index.html            blog index
blog/*.html                posts
assets/site.css            shared shell styles for every page except index.html
assets/site.js             shared links config + theme toggle, mobile menu, reveal
assets/live.js             the homepage's live builds, showcase, leaderboard, quiz and squads
assets/june.js             June, the Q&A bot: answers and behaviour, shared by both homepage templates
scripts/sync-june-kb.mjs   copies June's answers from the app into assets/june.js
assets/canvas.css          the Canvas template's styles
assets/canvas.js           the Canvas template's live data, workflow wires, level picker and background
assets/canvas-icons.js     the Lucide icons the Canvas template uses, without the whole library
assets/tool-logos.js       tool logos (Simple Icons) for the Canvas template's background tiles
assets/fonts/              self-hosted fonts for the Canvas template, with their licences
assets/brand/              logo, icons and the link preview image (see its README)
favicon.ico                root favicon, requested directly by browsers and scrapers
site.webmanifest           name, theme colour and icons for installed/home screen
```

## Editing links

Every link to the app, the WhatsApp community, the inbox and the social accounts
comes from the `SITE` object at the top of `assets/site.js`. Change it there once
and every page follows.

```js
var SITE = {
  app:      "https://app.automatenaija.com/login",
  whatsapp: "https://chat.whatsapp.com/",   // paste the real invite link
  email:    "hello@automatenaija.com",
  socials:  { twitter:"", linkedin:"", youtube:"", instagram:"" }
};
```

A social handle left empty is dropped from the footer instead of rendering a
dead link, so fill in only the accounts that actually exist. Until
`SITE.whatsapp` has an invite code, the "Join on WhatsApp" buttons point at the
contact page rather than at a broken invite.

## Live data on the homepage

The Arena cards (this week's build, the builder showcase) and the "Live from
the app" section (leaderboard, weekly quiz, squads, the numbers under the
heading) are filled by `assets/live.js` from one call to the app,
`SITE.live` (`https://app.automatenaija.com/api/home`, which is
`functions/api/home.js` in the app's repo, cached for two minutes).

The app decides what a visitor sees. Ranked students show as first name and
last initial, with a photo and a link only when their portfolio is public; the
showcase is only builds from public portfolios; squads show by name. If the
call fails, the Arena keeps the plain copy written in `index.html` and the
live section stays hidden, along with the menu links to it.

## Homepage templates

The homepage comes in two templates. Both read the same live feed and share
`assets/site.js` (links, theme, visit counting) and `assets/june.js` (June).

- **Canvas** (`index.html`): the homepage since 3 November. Light-first, laid out
  like an automation canvas. The hero is a member's path drawn as workflow nodes
  with live counts on the wires, this week's builds sit in lanes by level, graded
  builds read as an execution log, and a recent pass is shown as a credential.
  Automation tool logos float in the background. Empty `.anchor` spans keep the
  old links (`index.html#arena`, `#ecosystem`, `#opportunities`) landing on the
  nearest section.
- **Classic** (`classic.html`, at `/classic`): the previous homepage. Dark-first,
  the Arena, the showcase and the live section, with the cube in the hero. It is
  `noindex`, and still shows the old Beginner price and the old logo.

Canvas fills itself from `SITE.live` (`assets/canvas.js`).
Without the feed it keeps its static copy, points at the app for this week's
builds and hides the execution log and the credential card.

What each template writes in its own markup, so a change goes in both: the
pricing (Learn, the Automate levels and first-100 prices, hosted n8n), the FAQ,
and the tutors (names, roles, photos, links). June's answers live once, in
`assets/june.js` (see **June** below).

The Learn course is not open yet. Both templates show its card as coming soon,
with no price, and send people to the app's `/learn` page, where "Tell me when
it opens" puts them on the list. When the course opens, the card, the FAQ and
June's `learn` answer (below) change together.

**Going back to Classic:** rename `index.html` to `canvas.html` and `classic.html`
to `index.html`; in the new `index.html` remove the `noindex` meta and point its
`brand` link back at `index.html`; in `canvas.html` add `noindex` and set its
`brand` and footer links to `canvas.html`.

The Canvas theme opens in light for a first visit (`data-default-theme="light"`
on its `<html>`); a visitor's saved choice from either template wins.

## June

June on this site gives the same built-in answers as the June inside the app
(prices, plans, builds, credentials, squads, and AI automation basics such as
webhooks, APIs, 401 errors and agents). The app's
`src/lib/juneKb.js` (in `automate-naija-app`) is the source of truth; the block
between the `JUNE_KB` markers in `assets/june.js` is a generated copy. Never
edit that block by hand. After an answer changes in the app, run this from this
repo's root with the app checked out beside it, then commit `assets/june.js`:

```bash
node scripts/sync-june-kb.mjs ../automate-naija-app/src/lib/juneKb.js
```

The script puts three visitor-only answers first (signing up, the Learn
course, and the WhatsApp community), which are kept in the script itself. The
Learn one replaces the app's, which also offers June's "Your path" card, a part
of the app's chat this site doesn't have; it keeps the app's keywords. App pages named in an answer,
like `/challenges`, link to `https://app.automatenaija.com/challenges`.

Matching is the app's: a short question mostly about one answer gets it; a
looser match is offered as "the closest answer I have"; anything else gets a
list of topics and a pointer to sign up and ask June inside the app, which can
answer anything with AI. There is no AI on this site, because the app's AI
June needs a signed-in member.

## Adding a blog post

Copy an existing file in `blog/`, change the content, then add a card for it at
the top of the list in `blog/index.html`, just below the `NEW POSTS` marker.

## Drafted posts (reviewed before publishing)

The "Automate Naija — Daily Blog Post" n8n workflow still writes one draft a
day to the Supabase table `blog_posts`, picked from the last 24 hours of AI and
automation questions (forums, Stack Overflow, Reddit, Hacker News, Google
Trends, Google autocomplete).

Drafts are **not** published automatically. A daily stream of near-identical
AI troubleshooting posts reads to Google as scaled content and puts AdSense
approval at risk (see `editorial.html`, which the blog links from every post).

Drafts are reviewed in the app's admin console, at
`app.automatenaija.com/admin/blog` (owner only):

1. Read the draft in the preview, check it against the tool's docs and run its
   steps. To change wording, edit the row in Supabase before approving.
2. Approve it. The app (`functions/api/admin/blog.js` in the app repo) starts
   "Publish blog posts" here, which renders every approved post without a page
   into `blog/<slug>.html`, adds its card under the `NEW POSTS` marker in
   `blog/index.html`, rebuilds `sitemap.xml` and commits. Cloudflare Pages
   deploys the commit, and the console shows the post as Live.
3. Only posts about building automations (n8n, Make, Zapier and the tools they
   connect to). Reject consumer ChatGPT and model-vendor account topics.

Row-level security lets this repo's public key read only approved and published
posts, so a draft cannot be published by running the action by hand either.
The action can still be run by hand from the Actions tab, with or without
slugs, to retry.

- An existing page is never overwritten, so editing a published post by hand is
  safe: do your review edits on the page after publishing, or on the row before.
- `sitemap.xml` leaves out every page with a robots `noindex` tag.
- To take a post out of search but keep its URL working, add
  `<meta name="robots" content="noindex, follow">` above its canonical link,
  remove its card from `blog/index.html` and run the action (any slug, or none)
  to rebuild the sitemap. Nineteen off-topic posts were taken out this way on
  2 December 2026.
- To take a post down entirely, set its row's `origin` to `manual` in
  `blog_posts`, then delete its file and its card.
- The Monday and Thursday drafts explain a closed Arena brief; the other days
  are search-driven fixes.
- When you correct a published post, add a dated correction line above its FAQ
  and update `dateModified`, as the editorial policy promises.

## Comments on posts

Every post ends with a comments section (`assets/comments.js`, styles at the end
of `assets/site.css`). Comments are replies in a community thread in the app,
one per post, created the first time a member clicks "Add a comment"
(`app.automatenaija.com/blog-discussion/<slug>`). Members comment signed in and
under the community's moderation; the post page shows them read-only from
`app.automatenaija.com/api/blog-comments`. New posts get the section from
`post-template.html`; to add it to a hand-written post, copy the
`<section id="comments">` block and the `comments.js` script tag from any post.

## Branding

The mark, the favicons, the app icons and the share image all live in
`assets/brand/`, generated from the SVGs in that folder. `assets/brand/README.md`
lists every file, the brand colours and how to re-export the PNGs.

The nav and footer lockup on every page is the mark plus the wordmark:

```html
<a href="index.html" class="brand">
  <img class="mark" src="assets/brand/logo-mark.svg" alt="" width="30" height="30" decoding="async">
  <span class="brand-name">Automate<span class="brand-name-accent">Naija</span></span>
</a>
```

The green in the mark and in "Naija" belongs to the logo alone. The site's
accent colour is unchanged and still burnt orange: the `--lime` variable in
`assets/site.css`, and in the inline `:root` block at the top of `index.html`,
which index keeps its own copy of.

## Link previews (WhatsApp, X, LinkedIn, Facebook, Slack)

Every page carries its own Open Graph and Twitter card tags, built from that
page's `<title>` and `<meta name="description">`, plus a shared 1200x630 image at
`assets/brand/og-image.png`.

Two things to know before launch:

- **The image URL must be absolute**, so the tags hardcode
  `https://automatenaija.com/assets/brand/og-image.png`. If the site ships on a
  different domain, search and replace `https://automatenaija.com` across the
  HTML files - it appears in `og:url`, `og:image`, `twitter:image` and
  `rel="canonical"`.
- **The canonical and `og:url` values use extensionless paths** (`/about`, not
  `/about.html`), which is how Cloudflare Pages serves them. On a host that
  serves the `.html` URLs instead, add the extension back.

WhatsApp caches a preview per URL for about a week. To force a refresh after
changing the tags, run the link through
[Facebook's sharing debugger](https://developers.facebook.com/tools/debug/) and
hit "Scrape Again" - WhatsApp reads the same cache.

A new page needs the same block copied into its `<head>`, with `og:url`,
`og:title` and `og:description` pointed at that page. Blog posts use
`og:type="article"`; everything else uses `website`.

## Visit counting

`assets/site.js` also reports each page view to the Automate Naija app, so the
admin console (Activity > Visitors) shows who visits this site and where from,
next to the app's own visitors. There is no extra file to add to a new page:
anything that loads `assets/site.js` is counted.

- No cookie and nothing stored in the browser. A visitor is told apart for one
  day only, by a hash the server makes from their address and a salt that
  changes at midnight. The address is never kept.
- Sent: the page path, the referring site (host name only), any `utm_source`,
  `utm_medium` and `utm_campaign` on the link, and a window size class. Country
  and city come from the connection, on the server.
- Do Not Track and Global Privacy Control switch it off. It only reports from
  automatenaija.com, so a local copy or a preview deploy counts nothing.
- To tell WhatsApp visits from "Direct", put `?utm_source=whatsapp` on links you
  share there.
- The receiving end is `functions/hit.js` in the app repo. It accepts this site
  by its `Origin` header and ignores everyone else.

