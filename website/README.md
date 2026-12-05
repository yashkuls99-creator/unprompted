# The Chartered Channel: website

A fast, static portfolio website for **The Chartered Channel**, a CA-led finance content studio.

- **Two pages:** the homepage at `/` and the contact page at `/contact`.
- **No backend, database, CMS or paid services.** Astro builds plain HTML files, so any static host can serve them.
- **To change content, edit two files:** `src/data/portfolio.json` (videos) and `src/data/site.json` (everything else).

---

## Accounts & services

| Service | What it does | How to log in |
|---|---|---|
| GitHub | Stores the website code; every merge updates the live site | GitHub account: yashkuls99-creator |
| Cloudflare | Hosts the website and manages the domain (DNS, HTTPS, www redirect) | "Sign in with GitHub" (yashkuls99-creator) |
| Cloudinary | Stores and streams the portfolio videos | "Sign in with GitHub" (yashkuls99-creator) |
| GoDaddy | Domain registration (thecharteredchannel.com), **renew here every year** | Your GoDaddy account |

- Website: https://thecharteredchannel.com (www redirects here)
- Cloudflare project name: thecharteredchannel (a Worker, under Workers & Pages)
- Live site is built from the repository's default branch: `claude/gifted-ramanujan-5s63b8`
- Videos: Cloudinary cloud "eqexefrq"

---

## 1. What's inside

```
website/
├── src/
│   ├── data/
│   │   ├── portfolio.json   ← every UGC + Instagram video
│   │   └── site.json        ← follower count, contact details, founders, brand logos, SEO
│   ├── assets/
│   │   ├── thumbnails/      ← video thumbnails (auto-converted to AVIF/WebP)
│   │   ├── founders/        ← founder photographs
│   │   └── logos/           ← brand logos for the "Trusted by brands" strip
│   ├── components/          ← page sections (Hero, Studio, VideoCard, …)
│   ├── pages/               ← index.astro (/), contact.astro (/contact), 404, robots.txt, sitemap.xml
│   ├── scripts/             ← animations (GSAP), video player, menu
│   └── styles/global.css    ← colours, typography, layout
└── public/                  ← favicon, social preview image (og-image.png), _headers
```

Tech: Astro 5 (static output) · TypeScript · hand-written CSS · GSAP + ScrollTrigger (free) · Lucide icons · self-hosted Google fonts (Space Grotesk, Inter, Instrument Serif).

---

## 2. Run it on your computer

You need **Node.js 20 or newer** (22 is recommended): https://nodejs.org

```bash
cd website
npm install          # first time only
npm run dev          # opens http://localhost:4321
```

In `npm run dev`, the site shows **development placeholders**: sample videos, sample thumbnails and "Brand logo" boxes, each marked *Dev placeholder*. They are **never** included in the live website.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the live website into `dist/` (placeholders removed) |
| `npm run preview` | Serves the built `dist/` folder locally to double-check it |
| `npm run check` | Type-checks the project |

---

## 3. Adding a new collaboration video (the common task)

### Step 1: Upload the video to Cloudinary (free plan)
1. Create a free account at https://cloudinary.com. The free plan has a monthly usage allowance. Check their pricing page for current limits.
2. Go to **Media Library → Upload** and upload the vertical MP4.
3. Copy the video's delivery URL. It looks like
   `https://res.cloudinary.com/YOUR_CLOUD/video/upload/v1712345678/my-reel.mp4`
4. **Recommended:** make it smaller and faster by adding `q_auto,w_720/` after `upload/`:
   `https://res.cloudinary.com/YOUR_CLOUD/video/upload/q_auto,w_720/v1712345678/my-reel.mp4`

### Step 2: Add a thumbnail (choose one)
- **Option A (local file, best quality):** export a 9:16 frame (e.g. 1080×1920 JPG) and save it to `src/assets/thumbnails/`, for example `src/assets/thumbnails/brand-x-launch.jpg`. The site automatically converts it to small AVIF/WebP versions.
- **Option B (let Cloudinary make one):** use the same video URL, change `.mp4` to `.jpg` and add `so_1,w_540/` (take the frame at 1 second):
  `https://res.cloudinary.com/YOUR_CLOUD/video/upload/so_1,w_540/v1712345678/my-reel.jpg`

### Step 3: Add an entry to `src/data/portfolio.json`
Copy an existing block inside `"items": [ … ]`, paste it, and edit it:

```json
{
  "id": "brand-x-launch",
  "brandName": "Brand X",
  "campaignTitle": "App launch",
  "portfolioType": "ugc",
  "thumbnail": "thumbnails/brand-x-launch.jpg",
  "videoUrl": "https://res.cloudinary.com/YOUR_CLOUD/video/upload/q_auto,w_720/v1712345678/my-reel.mp4",
  "instagramUrl": "",
  "driveUrl": "",
  "externalUrl": "",
  "category": "Fintech",
  "featured": false,
  "displayOrder": 10
}
```

| Field | Meaning |
| --- | --- |
| `id` | Any unique short name (no spaces) |
| `brandName` | Shown under the video |
| `campaignTitle` | Optional, shown under the brand name |
| `portfolioType` | **`"ugc"`** (made for the brand's own channels) or **`"instagram"`** (published on @thecharteredchannel) |
| `thumbnail` | `thumbnails/file.jpg` (from `src/assets/`) or a full `https://` image URL |
| `videoUrl` | Direct MP4 link (Cloudinary or another CDN). Leave `""` to link out instead |
| `instagramUrl` | Link to the reel on Instagram (shows "View on Instagram" for Instagram collaborations) |
| `driveUrl` | Google Drive share link. Used **only as an external link**, never as a video source |
| `externalUrl` | Any other link. **YouTube links play inside the website's player**; other links open in a new tab |
| `category` | Optional small tag on the thumbnail, e.g. "Fintech" |
| `featured` | `true` puts the video first |
| `format` | `"vertical"` (9:16 reels, default) or `"landscape"` (16:9, e.g. YouTube videos). Landscape videos appear in a two-column row below the reels |
| `displayOrder` | Lower numbers appear first |

**What happens when someone clicks a video:**
1. If `videoUrl` is set, the video plays in a full-screen player on the site.
2. If that video fails to load, the player offers a button to the external link.
3. If there's no `videoUrl`, the card opens `instagramUrl` in a new tab, then `driveUrl`, then `externalUrl`. These cards show an "external" badge.

**Important JSON rules:** keep the quotes, put a comma between blocks (but not after the last one), and use `true`/`false` without quotes. If the build fails after an edit, paste the file into https://jsonlint.com to find the typo.

You can delete the sample entries marked `"placeholder": true` whenever you like. They only show in development.

### Step 4: Save and publish
Commit and push to GitHub (see section 6). Cloudflare Pages rebuilds the site automatically in about 1–2 minutes.

If you have more than 12 videos in a section, a **Show more work** button appears automatically.

---

## 4. Editing `src/data/site.json`

| Setting | Notes |
| --- | --- |
| `websiteUrl` | **Set this to your domain before launch**, e.g. `"https://www.yourdomain.com"`. It is used for canonical URLs, the sitemap and social previews. |
| `instagram.followerCount` | e.g. `"53K+"`. **Verify on Instagram before launch** and update it when it changes. Leave `""` to hide the stat. |
| `contact.email` | Business email. Shown on `/contact` with a mailto link and a "Copy email" button. |
| `contact.phone` | Include the country code, e.g. `"+91 98765 43210"`. |
| `contact.phoneDisplay` | Optional: how the number is displayed. |
| `contact.whatsapp` | WhatsApp number with country code, e.g. `"919876543210"`. Becomes a `wa.me` link. |
| `contact.whatsappMessage` | The pre-filled WhatsApp message. |
| `heroPhoto.src` | Optional photo of both founders for the hero, e.g. `"founders/hero.jpg"` (file in `src/assets/founders/`). |
| `founders[].photo` | e.g. `"founders/yash.jpg"`. Until a photo is added, an elegant monogram frame is shown. A 4:5 portrait works best. |
| `founders[].bio` | Optional short bio. Leave `""` to hide it. |
| `brands` | Brand logos for the "Trusted by brands" strip. The whole strip stays hidden until at least one brand is added. |

Any contact option left as `""` is **hidden automatically**.

**Adding a brand logo:** put the file (SVG or transparent PNG works best) in `src/assets/logos/`, then:

```json
"brands": [
  { "name": "Brand X", "logo": "logos/brand-x.svg", "url": "https://brandx.com" }
]
```

`url` is optional. Only list brands you have actually worked with and have permission to show.

---

## 5. Put the code on GitHub

1. Create a free account at https://github.com and click **New repository** (private is fine).
2. From the project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
   (If this project is already in a GitHub repository, just push to it.)

---

## 6. Deploy free on Cloudflare Pages (recommended)

Cloudflare Pages' free plan allows commercial sites and includes free HTTPS. Check https://pages.cloudflare.com for current limits.

1. Sign in at https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pick your GitHub repository.
3. Build settings:
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory (advanced):** `website` (because the site lives in the `website/` folder of this repository)
   - **Environment variable:** `NODE_VERSION` = `22`
4. Click **Save and Deploy**. You'll get a `*.pages.dev` address within a couple of minutes.

**Automatic redeploys:** every push to the production branch (usually `main`) rebuilds and publishes the site. Pushes to other branches create preview links.

### If Cloudflare only offers "Workers" (newer dashboard)
Cloudflare's newer dashboard sends Git imports to **Workers**. The project includes a `wrangler.jsonc` file, so this works too:
- **Project name:** `thecharteredchannel` (it must match `"name"` in `website/wrangler.jsonc`)
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Advanced settings → Path / root directory:** `website`
- **Production branch:** the branch that holds the website
- **Build variable:** `NODE_VERSION` = `22`

With Workers, a custom domain needs the domain's nameservers moved to Cloudflare (free).

### Connect your existing domain
1. In your Pages project → **Custom domains → Set up a custom domain** → enter e.g. `www.yourdomain.com`.
2. Follow the on-screen DNS instructions:
   - If your domain's DNS is already on Cloudflare, it's configured for you.
   - If your domain is with another registrar (GoDaddy, Hostinger, …), add the **CNAME** record Cloudflare shows (pointing `www` to `your-project.pages.dev`) at your registrar.
   - To use the bare domain (`yourdomain.com` without `www`), Cloudflare requires the domain's nameservers to be moved to Cloudflare (free). Cloudflare walks you through this.
3. **HTTPS** is issued automatically once DNS is verified (minutes to a few hours). Nothing to buy.
4. Set `"websiteUrl"` in `site.json` to the final domain, then push.

---

## 7. Optional: deploying on Vercel

Vercel also works (import the repository, set **Root Directory** to `website`; it detects Astro automatically). **However**, Vercel's free *Hobby* plan is for **personal, non-commercial use only**. A business website like this one needs an eligible paid plan under Vercel's terms. That's why Cloudflare Pages is recommended.

Any other static host (Netlify, GitHub Pages, your own server) works too: run `npm run build` and upload the `dist/` folder.

---

## 8. Changing the look

- **Colours per chapter:** top of `src/styles/global.css` (`html[data-chapter='ugc'] { … }` etc.).
- **Section text:** `src/components/Hero.astro`, `Studio.astro` (services + founders), `Closing.astro`, `src/pages/index.astro`, `src/pages/contact.astro`.
- **Animations:** `src/scripts/motion.ts`. Visitors who choose "reduce motion" in their device settings get a still version automatically.

---

## 9. Launch checklist

- [ ] `websiteUrl` set to the real domain
- [ ] Follower count verified on Instagram
- [ ] Business email / phone / WhatsApp filled in (`site.json`)
- [ ] Real portfolio entries added; placeholder entries deleted (optional, they never show live)
- [ ] Real brand logos added (only brands you've worked with)
- [ ] Founder photographs added (optional, a monogram shows until then)
- [ ] Optional: a new `public/og-image.png` (1200×630) if you'd like a photo-based share image
- [ ] Test the live site on a phone: play a video, tap each contact option
