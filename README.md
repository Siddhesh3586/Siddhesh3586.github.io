# Siddhesh Mahadik — Portfolio

Personal portfolio of **Siddhesh Mahadik**, Web Developer & AI Builder (BCA 2026,
Rasayani/Panvel, Maharashtra). Black + purple-neon glass design, mobile-first.

**Live:** https://siddhesh3586.github.io/

## What's inside

- **Hero** — intro, resume download (`Siddhesh-Mahadik-Resume.pdf`), GitHub/Instagram,
  count-up stats (59 live projects · 6 categories · 100% mobile-first).
- **Milestone block** — progress toward **100 live projects by 30 Dec 2026**
  with confetti Celebrate button.
- **Start Here** — NEXUS AI · FlatLink · Antariksh.
- **About** bento with highlights and expandable bio.
- **Featured carousel** — NEXUS AI, FlatLink, PyForge, VIRALCUT AI, ClipForge,
  GlyphCast (arrows, thumbnails, keyboard, auto-advance with pause).
- **All Projects** — all 59 project cards with category filters + search.
- **GitHub Repositories** — auto-synced live from
  `api.github.com/users/Siddhesh3586/repos` (search, refresh, show more;
  honest error + retry on rate limit).
- **Skills / Journey / Contact** bento — truthful skills (React & Power BI
  labelled "Learning"), journey timeline, and a contact form that copies the
  message to the clipboard for GitHub/Instagram (nothing is sent or stored).

## Files

| File | Purpose |
|---|---|
| `index.html` | All sections + 59 static project cards |
| `style.css` | Purple-neon glass theme, responsive layout |
| `script.js` | Nav/scrollspy, carousel, filter+search, GitHub API, contact |
| `siddhesh.jpg` | Portrait (150×150 source) |
| `Siddhesh-Mahadik-Resume.pdf` | Downloadable resume (v3) |

## Adding a new project (daily builds)

1. In `index.html`, add a `.card` block inside `#projectGrid`, **newest first
   inside its category group**, copying sibling markup and `data-category`
   (`ai-products` · `business-saas` · `money-finance` · `everyday-tools` ·
   `learn-create` · `games-fun`).
2. Bump the counts: hero `.stat` live-projects `data-count`, the milestone
   block (`data-count`, badge/count text, `--milestone-pct`, `aria-valuenow`),
   filter button counts, "Showing all N projects" text, footer/meta counts.
3. Publish `index.html` (plus `style.css`/`script.js` only if changed).

No build step, no framework — plain HTML/CSS/JS on GitHub Pages.
