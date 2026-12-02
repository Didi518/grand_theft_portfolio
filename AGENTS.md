# Grand Theft Developer: a GTA VI-style developer portfolio

A developer portfolio built on the layout and motion of the GTA VI website (https://www.rockstargames.com/VI). Fan-made, not affiliated with Rockstar Games.

- **Layout and motion** match the live site exactly: layout, type scale, colours, timing and easing.
- **Content and artwork** are ours: the text in `CONTENT.md`, and the illustrations, logo and videos in `src/assets/`.

## Inputs

1. The user's prompts.
2. This file, and `CONTENT.md` for every word on the page.
3. `src/assets/` (artwork, logo, fonts, `hosted-media.json`) and the screen recordings in `src/references/`.
4. The live site: the source for layout, sizes, timing and motion only.

There is no earlier code, notes or known values. Never assume a value from memory or from how similar sites usually work; find it on the live site.

## Stack

React + Vite, Tailwind CSS, GSAP (ScrollTrigger), Lenis for smooth scrolling. Plain JavaScript, no TypeScript.

## Method: Record → Measure → Extract → Rebuild → Diff

1. **Record:** `src/references/` holds one screen recording per section of the live site. They are the reference for motion and never ship.
2. **Measure:** with playwright-core and headless Chrome, dump computed styles and bounding boxes from the live site, sampling every 50px of scroll at 375, 768, 1024, 1440, 1920 and 2560px wide, plus phone landscape.
3. **Extract:** read the live site's front-end code for exact triggers, durations, eases and values. Prefer these to values fitted from recordings.
4. **Rebuild:** build from the numbers.
5. **Diff:** run the same measurement on localhost and compare.

Rules:

- Measure before building. When something looks off, measure both sites; never adjust by eye.
- Before trusting live-site numbers, check that headless Chrome received the same page a real browser does (compare with the recordings).
- When a value breaks the pattern found so far, measure it at every width instead of forcing it into the pattern.

## Definition of done

A section is done only when:

- its diff is within 1px / 1% at every width above. Mobile is part of the section, never a follow-up;
- its motion matches its recording, checked frame by frame;
- its handoffs work: what happens to the previous section as it arrives, pins, navbar changes, and the cursor glow (a soft light behind the page that follows the pointer: match its size, colour, blur, layering, and when it fades or returns);
- its text fits its artwork;
- `prefers-reduced-motion: reduce` gives a readable, static version, and everything clickable works by keyboard with a visible focus outline;
- nothing earlier broke: re-run earlier sections' checks after changing shared code.

Report what was checked and what still doesn't match.

## Tools

- Measuring and diff scripts live in `tools/` and stay reusable: they take a URL, a viewport width and selectors.
- Measurement output and temporary files go in `.measure/`, which is git-ignored.

## Assets

```
src/assets/
  brand/              the logo poster (VI + wordmark) and the loader logo
  fonts/              Outfit and Barlow Condensed (free, Google Fonts)
  site/               every image the page loads, already cut to size
    hero/             collage pieces + logo layers, desktop + mobile
    meet-the-developer/  services/  highlights/  clients/  blog/  footer/
  source/             the original artwork, grouped by shape, and the hero piece outlines
  hosted-media.json   Cloudinary links to the two scroll-scrubbed videos
```

- Use `site/` as delivered and never edit it by hand. If a slot needs a different crop, re-cut it from `source/` with a script in `tools/`.
- On the first pass through the assets, record which file belongs to which section under Findings, and keep that map current.

## Artwork

Our own artwork only. Never download, hotlink or trace Rockstar's images, video, logos or fonts.

- Measure each artwork slot on the live site (box size, aspect ratio, crop, focal point) at every width and fit our art to it. Never upscale past the original size. When square art fills a wide or tall slot, place it whole and fill the rest with a blurred extension, so text baked into the art stays readable.
- Check every crop at desktop and phone widths: the subject stays in view and clear of the text over it. Put a card's text on the side where the art leaves room.
- **Hero:** match the live site's layer count, canvas size and positions so the intro lines up; measure them first. The poster shown after the intro must match the intro's last frame pixel for pixel, or the logo flickers at the swap. All logo layers come from the same source, so they stack exactly.
- If no asset fits a slot, use a plain placeholder of the right size and list it under Open differences.

## Scroll-scrubbed videos

- Import their links from `src/assets/hosted-media.json`; never copy URLs into components.
- Build renditions with Cloudinary URL transformations: keep every frame, add a keyframe every few frames, drop the audio, and give portrait phones a 9:16 crop that follows the subject. The poster is the first frame of the same crop, so nothing jumps when the video takes over.
- Check each video's real length and frame count before mapping it to scroll, and how many pixels of scroll each frame gets. If a short clip would step, play it over part of the scroll range and hold the first and last frames either side.

## Page map

| Live section         | Our section                                                                            |
| -------------------- | -------------------------------------------------------------------------------------- |
| Loader               | Loader, with our loader logo as the shape                                              |
| Navbar               | GTD monogram, menu icon, and a "Hire Me" pill that appears as the hero scrolls away    |
| Hero (layered intro) | Our collage and logo, tagline, "Hire Me" button, tech tags, fan-made line, bottom-centred pink scroll cue              |
| Launch Trailer       | Meet the Developer: pinned scene, a wide featured card, and three project cards        |
| Ultimate Edition     | Services: scroll-scrubbed video backdrop and two service cards                         |
| Vice City, USA.      | Miami, USA.: bio over the scroll-scrubbed city video                                   |
| Feature cards        | Three wide cards: Open to Work, After Hours, Case Study (Off the Clock deferred per latest user request)                  |
| Shop                 | Clients: two cards                                                                     |
| Featured News        | Blog: three posts                                                                      |
| Footer               | Logo, "Build Your Own" pill, socials, links, disclaimer, "Rated D for Developer" badge |

Keep our own titles whatever the live site's headings say, and don't build promo strips or banners above the page. When the live page has something this page map doesn't, ask the user before building it.

## Content

Use the content from `CONTENT.md`, next to this file: it holds every word on the page, section by section. Put it in one content file, `src/content.js`, with one object per section, and have components read from it. `CONTENT.md` is the source of truth: when it changes, update `src/content.js` to match. A viewer makes the site theirs by editing `CONTENT.md` and swapping the artwork. Several images have titles painted into them; the copy in `CONTENT.md` matches them, so if you change one, change the other.

- **Voice:** first person ("I build…"). The developer's name appears only in the page title, the meta description and the bio.
- **Samples:** the name, projects, clients, numbers and links are samples for viewers to replace. Keep every link in one `LINKS` object, all set to `#`. Never present samples as real: where artwork shows real company logos or badges, label it as a sample (French: "Exemple" / "Exemples").
- **Disclaimer:** French localization: "Portfolio de fan, style GTA VI. Sans lien avec Rockstar Games." appears in the hero, the footer and the meta description. Keep this meaning; never remove it.

## Project memory

This file is the only context that carries between prompts and sessions. Keep it current so a new session can pick up exactly where the last one stopped.

- **Progress:** update it at the end of every task, before replying: done, in progress, next, and open differences from the live site. Write it for someone with no other context.
- **Findings:** add facts as they're established (asset map, how sizes scale, breakpoints, colours, fonts, code layout, non-obvious problems) with where each was measured.
- Keep both short. Delete anything proven wrong, and collapse finished work into one line.

## Git

- Commits are authored by the user. **Never add an AI co-author or attribution line** to commits or PRs.
- Commit only when asked. Never force-push.

## Progress

**Done:** scaffold (React 19 + Vite 8, Tailwind v4, GSAP, playwright-core dev), background, fonts, favicon, title/description. **Navbar + Hero layout (static, no motion)**: `src/components/Navbar.jsx/.css`, `Hero.jsx/.css`, shared scale + `.btn-pink` in `src/index.css`. Diffed vs live at 375×667, 768×1024, 1024×768, 1440×900, 1920×1080, 2560×1440, 844×390, 667×375: every structural box (nav, logo, menu, bars, pill box, hero, poster column, poster, row) within 1px at all portrait/desktop sizes. Keyboard: logo → menu → Hire Me, visible outlines; hidden nav pill is unfocusable. Tools: `measure.mjs` (multi-size, named selectors, `!` = first visible match, `--inject`, `--dismiss`, software GL), `diff.mjs`, `frame.mjs`, `make-favicon.mjs`.

**Done (continued):** User visually approved the intro incl. last cue at 3.641–4.141s; leave loader, timeline, layers and renderer alone. User asked to keep existing independent shards and move on to scroll. First scroll build adds Lenis 1.3.17, Hero exit and navbar pill, Meet the Developer and Services, using our artwork and CONTENT.md. Intro handoff: `usePageScroll` waits for `is-locked` removal, `startIntro.js` accepts a post-intro scroll-opacity event for the separate poster/logo groups and preserves both on resize; no intro timings changed.

**Done (continued):** User accepted the Hero/Meet/Services scroll build, the complete page through Footer and footer CTA hover. Local check-scroll confirmed Services 1.416667s, ready 4 and reversible seeks, no overflow at 375×667 and 768×1024. Keep validated sections and 4.141s intro intact.

**Done (continued):** French localization of all HTML/JS copy (Kevin, Montpellier, France; lang=fr; accessible labels). Preserve existing class names, media and animations. Original English text remains in some artwork; the city clip is unchanged. User must confirm the sample portfolio claims before publishing.

**Done (continued):** User approved the footer hover, global polish and production preview, including responsive; reported successful Vite 8.3.8 production build. User customized scrollbar locally. Final requested polish: independent fading logo during Hero → Meet transition, implemented as a 25% watermark with zero opacity at the existing Meet reveal end.

**In progress:** none; final logo patch awaits user visual confirmation.

**Next:** User will personalize links/projects/sample claims and deploy after validating the final logo polish. Run `npm run build`, `npm run preview` and updated `node tools/check-scroll.mjs http://localhost:5173/` if desired. Full live 1px/1% comparisons and real-video presentation/seek latency remain unverified; do not certify pixel-perfect.

**Open differences:**
- French copy: static Chromium fixture at all eight required viewports (actual JSX rendered without hooks, embedded original fonts/art, no Vite runtime): zero horizontal overflow, all feature card copy and footer CTA boxes fit, disclaimer remains between button and cue. Natural text widths change; poster y shifts by -5.109px at 768×1024 and -2.5px at 667×375 due to wrapping; other tested poster boxes unchanged. No CSS override used to force typography. Real Vite and animation retest pending. English lettering baked into images remains; existing Miami-themed city video has not been replaced by Montpellier footage.
- Final sections: user latest instruction specifies three Highlights, so render first three (Open to Work, After Hours, The Heist), keep Off the Clock artwork and deferred copy in CONTENT.md. Source recording and earlier map had four. Existing project grid did not implement a carousel; new Clients/Blog use shared native horizontal scroll-snap and arrow controls on narrow viewports, with desktop grids. Earlier project grid unchanged. Footer uses text social links and original developer badge, not Rockstar icons.
- Miami pin range 250lvh, scale 1→1.1 and text gradient endpoints from saved c49 BackOfBox and n5j5p6* CSS. Entry/fade offsets adapted to normal flow after Services; original root overlap and radial mask not reproduced exactly. No direct live diff. City source (6.2s / 149 frames declared) uses same URL derivation and seek helper as Services; actual Cloudinary rendition and crop unverified here (DNS blocked). Exact frame/box diff and real React/Vite carousel controls pending.
- Final sections tests: Chromium standalone fixture generated from new JSX (without React hooks), saved GSAP/ScrollTrigger 3.12.5 and Lenis 1.3.17, synthetic 149-frame 24fps city video. At 1440×900, 375×667, 844×390: city seeks 0 → 3.0833 → 6.1667 → 0, pin/fade, footer reached, hero/pill restored, zero horizontal overflow. Reduced motion all eight sizes: zero triggers, zero horizontal overflow, highlight copy fits. New JSX syntax checked with TypeScript transpile; `check-rest.mjs` syntax checked. React carousel buttons, actual Vite and Cloudinary not run here.
- New cards use same feature styles; After Hours source is 1024px wide, capped with blurred extension on wider screens. Art assets unchanged. Blog and footer dimensions/copy fit are initial implementation, not certified against live. All link destinations remain samples.

- Tagline "FULL-STACK DEVELOPER" is longer than live's line: wraps (balanced, as live's type does) at 844×390 and 667×375 → stack +11.3px / +5px, poster 5.6px / 2.5px higher. Fix = shorter line in CONTENT.md, or accept.
- Widths that follow our copy/font, not layout: tagline lines, hero button, nav pill (min-width 24u applies), tag row (right edge matches live logos' right edge).
- Tagline style follows the live CSS (h4 + lilac h5); the recording (pre-release) shows two equal white lines. Live page changed since recording (promo strip, "available now", Buy Now).
- Static pink scroll cue added with user approval; geometry is provisional (recording-derived, live computed CSS unavailable). Intro fade 0.5s, ends with final UI (starts 0.5s before intro end); hover and scroll/click behavior deliberately deferred.
- Live serves 3 poster crops (16:9, 1:1, 160:177); we have 16:9 + square, so 160:177 boxes (portrait phones) crop ~5% off each side of the square art. Mobile `poster.avif` is 640² while its box is ~267–352 css px (×3 DPR ≈ 800–1050): soft on high-DPR phones.
- Intro staging is a user-requested adaptation, not Rockstar-exact offsets: fly-in begins at overlay fade, navbar begins immediately, logo starts at 90F, CTA/text start at 142F, cue starts at 223F minus 0.5s. Total 223F (4.1414286s) from overlay fade, plus loading and 1s loader-logo fade; reduced motion skips reveal. Loader CSS unchanged.
- Intro: saved reference has a complete VI before wordmark reveal; ours has a split VI extracted from the combined logo, so the centre is incomplete before the wordmark fills it. No clean underlying VI asset in supplied archive; no art changed. Exact reference frame matching not signed off. Portrait/ultrawide use cropped square/wide art; ten shards vs nine original.
- Scroll: first integration only. Hero exit uses extracted 100/40/70/130 timing units, scale .9/.85, navbar .3s and 40% trigger; scale/fade applied to inner wrap instead of the pinned root; canvas logo independently fades. Meet scene overlaps hero by 65lvh, reveal 0–65% of hero scroll, cards margin 35lvh; Services video holds first/last quarter of scrub range. These offsets, card styling/crops and navbar gradient are adaptation choices, not fully diffed. Base cursor glow now implemented; reference theme-dependent glow colors and handoffs remain to measure. Chevron original is decorative, with drop shadows and a pulse; shadow added, exact keyframes not available.
- Scroll measurements: isolated Chromium with saved GSAP/ScrollTrigger 3.12.5 and Lenis 1.3.17, equivalent HTML fixture, synthetic 34-frame clip. Hero rest/reversal, pill, visible backdrop fade, video forward/reverse and no horizontal overflow checked at 1440×900, 375×667, 844×390. Reduced-motion static layout checked all eight sizes. Real React/Vite, GSAP 3.15.1, intro regression with actual app, actual Cloudinary clip and 1px/1% comparison not executed here (network/DNS unavailable).
- Video source metadata is declared in hosted-media.json, not re-probed. Derived URLs request smart 9:16 crop, no audio and keyframe interval 0.125s. Derived source may be rejected or ignore original edit-list trim; fallback original URL then poster; if poster fails, plain dark placeholder. Verify exact crop/first frame, frame count and subject tracking. Project cards below 1280 wrap to 2/1 columns for accessible static layout; original carousel behavior is not yet replicated. Card artwork rights/copy flags unchanged. All links are samples '#'.
- Viewport meta: live disables zoom; we keep zoom enabled (accessibility).

## Findings

- **Footer CTA hover polish (2026-11-26):** saved `.measure/live.html` maps Get Rockstar Propaganda to `_18g0m2t0`; `.measure/live-css.txt` gives hover `#ffffff0d`, pressed `#ffffff1a` and 0.2s ease-in-out background transition, but no CTA box-shadow. User requested shadows: intentionally reuse saved Hero `_191jtbmy` hover/focus/pressed shadow values and 0.5s linear shadow transition. Keep existing footer base layout/colors and focus outline, remove underline only on CTA interactive states, disable transition for reduced motion. Only `Rest.css` and this log changed. Standalone Chromium HTML/CSS fixture with project Outfit font and responsive scale: unchanged CTA bounding box, hover background/shadow/no underline, active shadow, visible keyboard focus and no reduced-motion transition at all eight documented viewport sizes. Live footer exact glow not established; adapted effect, Vite visual check pending.

- **Final sections reference:** saved `05-vice-city.mov` and `06-features-to-footer.mov` sampled every 2s; `.measure/js/c49.js` module 771481 and `.measure/live-css.txt` n5j5p6*, _15id12y1, _82fiuk*, _10vlklc*, jjnta2* provide city pin range, text gradient endpoints, card rows, section gutters and footer layout. `--jhqn1xr` = 18u, `--jhqn1xj` = 10u, `--jhqn1xb` = 5u, `--jhqn1xh` = 8u.

- **Scroll source:** saved `.measure/component.txt` and `.measure/js/c49.js` provide Hero/Meet/Services timelines; `.measure/live-css.txt` classes `_6sjiom*`, `_158v41*`, `gihvh7*`, `s7pzuf*` provide scene and card geometry (scene 100vh, featured 5:2, service tall 37:20, wide 5:2, page scale). Local markup differs; exact reference measurements of new sections still needed. `tools/measure.mjs --scroll-step 50 --scroll-max <y>` adds per-Y records, `diff.mjs` matches by viewport and scrollY. New `tools/check-scroll.mjs` checks actual Vite handoffs and video metadata/time.

- **Background:** live `body` background-color `rgb(12,13,27)` = `#0c0d1b`, colour `#fff` (computed style, 375 + 1440, 2026-11-24). Tailwind token `ink`. Recording 01 frames read ~rgb(5–18, 6–18, 16–34): loader gradient + compression, consistent.
- **Measuring the live site (2026-11-24):** headless Chrome stalls on the loader unless launched with software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader`, built into `measure.mjs`). Serves French unless `--locale en-US`. Hide `#onetrust-consent-sdk` (cookie banner) and the promo strip `._1bkvte7` with `--inject`, plus `--promo-banner-height:0` (the nav still sits at y=60 at some sizes: compare nav children with `--rel`). Wait ~16s for the intro. Hero row/tagline/button exist twice (one per layout): measure with `!selector`. Class names are hashed (`_191jtbm*` hero, `_12q75i5*` nav) and may change on redeploy. Recordings show the pre-release page; layout matches today's live page apart from the strip and copy.
- **Scale (live CSS):** 1u = `min(1vw / D, 25.6px / D)`; D = 1 (<768 portrait), 2 (<768 landscape), 3 (768–1023), 3.5 (1024–1439), 4 (≥1440), 4.5 (aspect ≥ 2.25, unless <768 landscape). Page side margin: 7.5vw (<1024), 15vw (<768 landscape), 10vw (≥1024), 13vw (≥1440), 64u (≥1920); max-width 2560. In `index.css` as `--u`, `--page-x`.
- **Navbar (live CSS):** fixed, z 10, padding 6u (<768) / 7u (768–1023) / 10u; icon buttons 12u square, white, hover `#fff9cb`, pressed `#ebe5b7`, focus outline 1u white; logo icon width 7u / 9u (≥768), box 1.31:1; menu = 2 bars 5u × 1u (≥768: 7u × 1.5u, rounded to .5px), gap = bar height; right group gap 2.5u / 4u. Pill: 10u tall, padding 0 5u, text 3.5u, starts at opacity 0.
- **Hero (live CSS):** section 100svh grid, content centred; column `min(100%, 120svh)`, stack gap 8u (<768: 6u); poster 16:9. Aspect 0.6–1: column `min(80%, 60svh)`, poster 1:1. Aspect ≤0.6: poster 160:177. Aspect ≥2.25 (or <768 & ≥2): column `min(100%, 150svh)`, gap 5u, poster 64:27. <768 portrait/square: column `min(100%, 40svh)`. Row: 3 equal columns, padding 0 2.5u. Tagline: line 1 5.5u Medium −0.0075em white + glow `rgba(253,251,255,.25) 0 0 28px`; line 2 4u Bold −0.005em `#ccc2f5` + glow; gap 3u; uppercase, line-height 1. Button: 14u tall, padding 0 7u, text 4.5u, −0.015em; transitions 0.5s linear; hover/focus glows. Platform logos (our tags): 5u tall, column, right-aligned, gap 3u. Portrait phones: tagline moves above the poster (centred, line 1 6u, gap 2u), logos in a row (gap 6u, margins 3.5u/2u, 4.5u tall), then button (12u tall, padding 0 6u, text 4u, margin-top 2.5u). Landscape phones: line 1 3.5u, line 2 3u, gap 1.5u; button 10u / 0 5u / 3.5u; logos 3.5u, gap 1.5u; row gap 4u.
- **Button colours (live tokens):** rest `#ffb2c6` / text `#0c0d1b`; hover + focus `#fdfbff` / `#9c4958`; pressed `#fed6e3` / `#693c56`; focus outline 4px `#ffb2c6`, offset 4px.
- **Backdrop + cursor glow (live):** fixed layer `#0c0d1b`; glow = fixed 150vmax circle, `radial-gradient(#1f1f38, transparent)` at opacity .5, with a 3% noise overlay; hidden on coarse pointers; sits at the top-left until the pointer moves.
- **Fonts (live, 1440):** ArtDeco Regular 400 / Medium 500 / Bold 700, ArtDeco CondensedBold 700 / CondensedHeavy 900, RageItalic 900 (preloaded woff/otf). Ours: ArtDeco Regular/Medium/Bold → Outfit (`font-sans`), Condensed → Barlow Condensed (`font-condensed`); 3 woff2 preloaded in `index.html` (Vite hashes the hrefs to the same files the CSS loads). RageItalic has no stand-in yet.
- **Favicon:** live ships one `favicon.ico` 48×48. Ours: `public/favicon.ico`, 48×48 PNG-in-ICO of `brand/logo-poster.png`, regenerate with `node tools/make-favicon.mjs`.
- **Code layout:** `src/content.js` holds `page` (title, description, logoAlt), `DISCLAIMER`, `LINKS`; `vite.config.js` injects `page.title`/`page.description` into `index.html` (`%PAGE_TITLE%`, `%PAGE_DESCRIPTION%`).
- **Asset map** (checked file by file, 2026-11-24; sizes are natural px). `source/` = originals, only for re-cutting; `site/` = what the page loads.
  - **brand/**: `logo-poster.png` 1448×1086, full logo (sunset VI + white wordmark): source of hero logo layers, footer logo, favicon. `loader-logo.svg` 247×150, wordmark letters as one flat shape: loader.
  - **fonts/**: `outfit-variable.woff2`, `barlow-condensed-700/900.woff2` (see Fonts). **hosted-media.json**: `services` (neck-turn clip, 1280×720 24fps, 1.42s / 34 frames, Services backdrop) and `city` (pull-back from sportbike, 1280×720 24fps, 6.2s / 149 frames, Miami backdrop).
  - **site/hero/desktop/** (all 2560×1440 transparent canvases, piece placed at its box): shard-01 off-the-clock poster (40,40 459×595); 02 beachfront-classic-car (518,40 753×771); 03 code-master-supercar (1290,40 715×557); 04 the-heist poster (2024,40 495×717); 05 sunset-codeposter (40,638 459×761); 06 supercar-tech-stack (518,802 541×597); 07 performance-speedboat (1078,928 473×471); 08 full-stack-developer poster (1570,576 437×823); 09 achievements (2024,758 495×641); 10 rooftop-full-stack (1146,620 387×215, small centre piece). `poster.avif` = all ten composed (the post-intro background). Logo layers: `logo-vi` (VI with wordmark area filled dark, box 790,466 865×647), `logo-gta` (white wordmark only, 872,562 731×479), `poster-logo` (both combined, same box as logo-vi).
  - **site/hero/mobile/** (1366×1366): 01 beachfront (32,32 363×379); 02 code-master (414,32 529×449); 03 supercar-tech-stack (962,32 371×407); 04 off-the-clock (32,414 431×553); 05 the-heist (926,442 407×479); 06 rooftop (682,544 225×95, centre); 07 sportbike-rider (482,740 425×325); 08 speedboat (32,950 431×383); 09 supercar-projects-tower (484,1066 423×267); 10 achievements (926,906 407×427). Mobile uses no full-stack posters; desktop uses no projects-tower/sportbike. Logo layers: logo-vi/poster-logo 246,390 777×581; logo-gta 318,476 659×431. **`poster.avif` is only 640×640** (layers are 1366): check against the intro's last frame before using.
  - **site/meet-the-developer/**: `scene` 1672×858 (projects-developer-supercar, dev with laptop + supercar); `featured-desktop` 1672×669 / `featured-mobile` 628×941 (sportbike-rider); `card-1` AI Book Assistant, `card-2` 3D Basketball Website, `card-3` React Native app (all 1254×1858: square project art on top, blurred extension below; titles painted in).
  - **site/services/**: `card-tall-desktop` 1641×887 / `card-tall-mobile` 481×887 (site-glow-hotel-sign: dev on ladder fixing a neon "Your Site Glows" sign); `card-short` 1672×941 (rooftop-full-stack: dev on balcony, cat, laptop).
  - **site/highlights/** (wide cards under Miami): `open-to-work` 1983×793 (sunset-coast, dev on classic car at the beach); `after-hours` 1024×410 (after-hours-nightclub, crowd; source only 1024 wide); `the-heist` 1983×793 (vault-heist, vault + masked crew); `off-the-clock` 1774×709 (alligator-float, dev on an alligator pool float).
  - **site/clients/** (1254×1858, square art + blurred extension): `clients` (key rack, "25+ happy clients", real company logos); `testimonial` (Miami postcard with the quote).
  - **site/blog/**: `post-1` 700 AI Agents Escaped, `post-2` Agentic Engineering in 2026, `post-3` Think System Design & Architecture (1672×941, titles painted in, match CONTENT.md).
  - **site/footer/**: `logo` 807×540 (whole logo).
  - **source/** originals: posters 941×1672, squares ~1254², scenes ~16:9, banners ~5:2 (alligator-float 2:1), projects/clients 1254², blog 1672×941; `hero-masks/` = one outline per hero piece, same canvases and boxes as the shards. Every original is used somewhere.
- **Art vs copy / rights flags** (unresolved, ask user): `card-3` art says "React Native duolingo clone" (real brand) but CONTENT.md says "React Native Language App"; sportbike art (`featured-*`, mobile shard-07) has "LOS SANTOS" on the tank top (a Rockstar place name); clients key rack shows real logos (OpenAI, Shopify, Figma, Notion, Stripe, Vercel, Slack, Airbnb, Spotify, Dropbox) and the achievements piece shows AWS/Meta "certified" badges: need a visible "Sample" label; card-1 shows real book titles. Services big card's painted text ("Your Site Glows", "I Make It Glow") is a tagline, the card title "Code Rescue" isn't painted.

- **Static scroll cue (2026-11-25):** `02-hero-scroll.mov` at 0.1s (2884×1806 encoded pixels) shows a rounded, shallow V ~62×24px, ~22px above the bottom. Using the existing scale with an inferred 2× capture of ~1442px CSS width, provisional cue width 8.5u, aspect 62:24, bottom 3u; existing pink token (exact live color not independently measured). Original SVG, decorative/non-interactive. Equal outer grid tracks keep the Hero stack centred; CSS anchor positioning centres disclaimer between CTA bottom and cue top, with lower-grid fallback for older browsers. Static HTML/CSS fixture (Chromium 144, original font files and equivalent base styles, no React/GSAP runtime): all eight documented viewport sizes measured before/after, max structural delta 0px, midpoint gap imbalance ≤0.05px, no overlap in tested Chromium; landscape free gaps ~0.9px at 844×390 and ~0.15px at 667×375. Live CSS unavailable (DNS blocked); full Vite build, intro, older browsers and live diff not validated. At that task the cue had no intro animation; the subsequent intro pass adds it (see below).

- **Loader/intro refinement (2026-11-25):** sources `.measure/loader.txt`, `component.txt`, `renderer.txt`, `cam.txt`, `.measure/js/c49.js` (portrait/ultrawide). Loader CSS cycle 2.15s; fadeout event starts GSAP; logo 1s cubic-bezier(.2,0,.8,1), overlay 1.3s cubic-bezier(.4,0,.8,1). Real layer decode + fonts + fallback art before handoff; pulse cancellation has a bounded wait, asset errors recover to existing static art; root inert/scroll locked until both phases finish. CSS linked in HTML before React. Existing renderer uses the same 5000/(5000+max(z,-4999)) depth projection as saved source; keep its art cover fit for available crops. Explicit initial layer state for deterministic seeking. 140 timeline units / 2.6s; shard opacity .5 at 30F, reveal delays 25..65F (extra local shard 70F), VI alpha 90..120F, wipe 90..205F (ultrawide 90..170F from c49), pink glow 110..160F, warm glow 133..163F, hole 130..155F, glows fade 163..223F. Stack zoom 190F power2.inOut; CTA 42F and UI 81F from 140F. Cue from 223F for 0.5s sine.inOut, total 4.6414286s, then unlock if loader also complete. Final canvas retained, no poster swap. Existing custom frame fill and extra shard are adaptations, not live values.
- **Validation limits:** npm registry DNS unavailable; local network navigation blocked by Chromium. Ran isolated HTML/CSS fixture with actual project intro JS (asset imports embedded), actual project art/fonts, saved GSAP 3.12.5 for tests only, not the installed 3.15.1 or React/Vite/Tailwind runtime. Normal 1440×900 intro reached 4.6414286s, cue stayed hidden through 4.141s and reached opacity 1 before unlock; reduced-motion on all eight specified viewports; broken shard static fallback and resize 1440×900 → 375×667 during intro recovered. Static fallback geometry matches normal 1440×900 fixture after preserving disclaimer translate. 16 paired reference frames at assumed t0=3.41s, 1494×833 DPR1 (recording 2988×1666 HDR, 735 frames); similar layout/timing but visible logo difference and color conversion not a pixel diff. Full per-frame review, live 1px/1% checks and real Vite build/lint, slow-network and warm-cache actual app remain open. `?introDebug=seek` pauses autonomous start for deterministic comparison; `tools/intro-frames.mjs` uses it; `tools/check-intro.mjs` is a new real-app smoke check (syntax checked, not run against Vite). No changes to site artwork, hover, scroll animations, Lenis or navbar geometry.

- **Second intro refinement (2026-11-25):** `loader.js` starts/observes a full 2.15s shine cycle after SVG decode, in parallel with asset decoding; waits for cycle before fading; normal handoff starts timeline at overlay fade (1.3s). `timeline.js`: original 2.6s fly-in, depths/eases retained; navbar 81F from zero; VI/wordmark relative offsets preserved but moved +50F, logo begins 140F/2.6s; CTA/text begin after wipe at 255F/4.735714s desktop or 220F/4.085714s ultrawide; cue starts after UI/glows, desktop 6.24s, ends 6.74s. Resize no longer completes intro; refit during animation then settle correct artwork before unlocking. Isolated Chromium sampled real-time intermediate states (nav visible, VI hidden; VI visible, CTA hidden; CTA visible, cue hidden; cue visible, unlocked), eight reduced-motion viewports, resize from 1440x900 to 375x667, and corrupt shard fallback. Loader CSS isolated pixel test at 1440x900 (same existing mask/keyframes): at 0ms zero bright pink pixels, at 900ms 2402 pixels with R>100 and R>1.1G. This confirms the CSS sweep renders; full Vite cold/warm retest and visual recording diff remain outstanding. No asset/layout/scroll/hover changes.

- **Timing-only final pass (2026-11-25):** removed +50F logo offset, moved final UI to 142F (2.6371429s), aligned cue label with final UI. 142F + 81F = 223F; unchanged fly-in 2.6s, wordmark wipe lengths, glow durations, individual fade durations and easings. Isolated Chromium (saved GSAP 3.12.5, same fixture as earlier) measured matching tween start times for CTA/disclaimer/cue, duration 4.1414286s, poster→logo→overlapping final UI, unlock with all opacities 1; reduced motion at 375×667, 1440×900, 667×375, resize to portrait during intro and broken-image fallback passed. `check-intro.mjs` now tests shared tween start and concurrent visibility; explicit no-preference for normal and resize tests; syntax checked, real Vite execution pending. No loader, renderer, layout or asset changes.

- **Cue-only final adjustment (2026-11-25):** user approved previous choreography except early cue; delayed its existing 0.5s sine.inOut tween to 223F minus 0.5s. Isolated Chromium fixture (saved GSAP 3.12.5, 1440×900) sampled CTA fully visible with cue hidden at 3.605s, cue opacity .3804 at 3.853s and .9847 at 4.102s, both fully visible and scroll unlocked at 4.1414286s. Updated `check-intro.mjs` to test separate late cue phase and unchanged timeline end; syntax checks passed, real Vite test pending. No other tween or layout changes.

- **Global polish, targeted pass (2026-11-26):** saved `c10.js` and `_1637kzg7` CSS establish 150vmax radial spotlight, #1f1f38 base, opacity .5→1 on interactive hover, 400ms linear quickTo x/y, 500ms sine.inOut opacity and 3% procedural noise; fixed clipped layer behind content, off on touch and reduced motion. `Hero.css` cue shadow from `_1smfa212` uses max(5vw,10vh) × .025/.1, same geometry/intro. No hover on original decorative SVG; source mentions an alternating pulse but saved CSS lacks keyframes, not invented. Play controls source `_1v08jgz0` and `s7pzuf2s` .5s ease-out, disable movement in reduced motion. Video helper coalesces seeks at most once per animation frame, queues only latest target, records presented mediaTime via requestVideoFrameCallback; retains 24fps mapping, existing scroll ranges and URLs. Chromium standalone tests with saved GSAP and synthetic 34/149-frame clips: glow tracks desktop pointer and hover intensity; hidden in touch portrait/landscape and reduced motion; no overflow in isolated fixture; forward/reverse currentTime reaches expected frame, desktop presented times within one 24fps frame (first preloaded frame may precede callback registration). `check-polish.mjs` syntax checked, requires local Vite/real Cloudinary. Live Rockstar DNS resolution failed; no complete live diff, real-video smoothness or section geometry certification. Intro files, assets, content, layout and scroll triggers untouched.

- **French localization (2026-11-26):** `CONTENT.md` and `src/content.js` synchronized in French, Kevin/Montpellier in visible copy and metadata, `index.html` lang=fr, navbar/carousel/Services accessibility labels centralized. Removed unverified example eight years of experience from the personalized bio and labeled numerical case-study claim as an example. Kept dates and other example data for user review. No changes to CSS, assets, links, timeline, selectors, scroll hooks or dependencies. Static fit checks described under Open differences; no full Vite build performed.


- **Final logo persistence polish (2026-11-26):** User-requested departure from the reference: separate landed poster and complete logo into cached Canvas composites; preserve the existing 180-unit Hero exit, its poster fade (units 50–120, power3.out), scale, UI fades and Meet pin/reveal. Logo fades 1→.25 at units 50–75, holds through unit 90, then fades .25→0 (sine.inOut) by unit 117 = 65% of the Hero scroll range, the existing Meet reveal endpoint. Same behavior in the fallback pictures, reset/rebuild on resize or reduced-motion mode change. No changes to intro timeline, assets, copy, CSS, links, scrollbar, dependencies or other sections. Updated `check-scroll.mjs` to inspect both alpha state and rendered pixels. Standalone Chromium fixture with actual assets and saved GSAP/Lenis/ScrollTrigger: desktop 1440×900, portrait 375×667 and landscape 844×390 reached .25 logo with ~.053 poster alpha at 48% scroll; at 66% scroll Meet fully visible, canvas alpha 0; return restored identical sampled canvas hash and layout coordinates; 1440→375 resize and corrupt-shard fallback passed; reduced-motion 375×667 and 1440×900 remained static with no scroll triggers. Full React/Vite build of this patch not run here; user must validate locally.

- **Portfolio timing-only experiment (2026-12-02):** user approved shortening the intro for evaluation; supersedes the earlier instruction to keep its playback duration intact. Loader CSS cycle 1.2s, logo fade 0.3s, overlay fade 0.7s (parallel with GSAP); timeline timeScale 1.38, original 223F choreography unchanged, effective playback ~3.001s. Nominal total ~4.501s instead of ~7.291s, excluding additional asset loading and rendering overhead. Reduced motion, artwork, layout, easing, scroll handoff and all scroll animations unchanged. The real-app smoke test checks the new playback duration as well as the original choreography; visual approval remains pending.

- **Drawer navigation (2026-12-02):** replaces preliminary dropdown. Reference supplied Rockstar CSS and screenshot: 40vw desktop (bounded by 100vh), 85vw mobile portrait, 500ms slide, blur(150px) brightness(1.2) saturate(2.5), 1s stage fade with 250ms delay, 150ms link hover. Uses native modal dialog for keyboard focus and Escape, existing GTD full logo, current section highlight, existing anchors, French labels and existing fonts. No new promo strip, no fake submenus, no changes to intro or ScrollTrigger. Panel gradient and stage logo are GTD adaptations; mobile/real-app fidelity requires local verification.

- **Projets réels (2026-12-02) :** remplacer uniquement les trois affiches projets et leurs contenus : 6 Stars Food (MERN), Vicecode (OpenTUI/Bun, démonstration à venir), GroovyTube (Next.js). Les images conceptuelles sont composées à partir d’illustrations générées, avec titres français, carré source et extension floutée AVIF 1254×1858 ; ce ne sont pas des captures des applications. Conserver le grid, les proportions, le play, le hover existants ; Vicecode reste un article non interactif tant que `LINKS.projects[1]` vaut null. Deux sites dans des onglets séparés. Pas de modification de la navbar, de l’intro ou du scroll.
