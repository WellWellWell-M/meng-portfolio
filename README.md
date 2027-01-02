# meng-portfolio
Portfolio website with bilingual support

## 2026 portfolio preview

Local preview: from the repository root run `python3 -m http.server 18750 --bind 127.0.0.1` and open `http://127.0.0.1:18750/zh/` or `/en/`.

- Current pages: `zh/index.html`, `en/index.html`; black-and-white illustrated layout and interactions: `portfolio-assets/chalk.css`, `portfolio-assets/chalk.js`; visual assets: `portfolio-assets/`.
- Current Games, Comics, Writing and AI Workflows views include project notes, image galleries and reading samples.
- The main root chooses the browser language and preserves anchors.
- Playable project links open their published project sites. No raw player conversation or unpublished long-form novel text is embedded.

Promotional art: official TapTap game listings (Fuyao https://www.taptap.cn/app/303999, Shiguang https://www.taptap.cn/app/167416). Official listing images, not personally authored artwork.

## Website analytics

Cloudflare Web Analytics (free, no cookies) is enabled only on the published bilingual portfolio, not localhost or other project sites. The loader is `portfolio-assets/analytics.js`; it respects Global Privacy Control and Do Not Track. The root language redirect is not instrumented, preventing a duplicate initial visit. Review aggregate analytics in the Cloudflare dashboard. The beacon token is a public website identifier, not an API key.

## Rights and attribution

The MIT license in this repository applies to the website software. Original literary works, scripts, game narratives, artwork, audiovisual assets, and other creative content are not offered under an open-source license; rights are reserved by their respective rights holders. Third-party materials remain subject to their original licenses. This notice does not retroactively alter permissions already granted.
