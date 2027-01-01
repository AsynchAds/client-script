# AsynchAds™ — Client SDK

The official lightweight (~7 KB Brotli), zero-cookie client SDK and local test playground for AsynchAds — privacy-first ad-serving infrastructure for direct sponsorships across developer blogs, documentation sites, newsletters, and GitHub READMEs.

## What's Inside

- **`content.js`** — Zero-dependency vanilla JS tag that renders `card`, `inline`, and `banner` placements, inherits host site typography/colors, tracks viewable impressions via `IntersectionObserver` + `sendBeacon`, and enforces client-side frequency caps.
- **`styles.css`** — Default stylesheet for `.ui-content-card`, `.ui-content-inline`, and `.ui-content-banner` units.
- **`playground.html`** — Interactive local test harness for testing dark/light host themes, diagnostic previews, and `data-no-storage` mode.

## Quick Embed (Production)

Drop a placement container and the async script anywhere on your page:

```html
<div data-placement-id="YOUR_PLACEMENT_ID" data-asynch-format="card"></div>
<script src="https://cdn.asynchads.com/content.js" defer></script>
```

### Strict Zero-Storage Mode (UK/EU ePrivacy)

By default, `content.js` uses zero cookies and stores only a local 24-hour campaign frequency counter (`_a_freq`) in `localStorage`. To disable all device storage and keep frequency caps strictly in memory:

```html
<div data-placement-id="YOUR_PLACEMENT_ID" data-asynch-format="card" data-no-storage="true"></div>
<script src="https://cdn.asynchads.com/content.js" defer></script>
```

## Running the Local Playground

1. Download or clone this repository strictly for local testing and security auditing:
   ```bash
   git clone https://github.com/AsynchAds/client-script.git
   cd client-script
   ```
2. Serve the folder over HTTP (required so `fetch()` and relative `./styles.css` resolve cleanly):
   ```bash
   npx serve .
   # or: python3 -m http.server 8080
   ```
3. Open `http://localhost:8080/playground.html`, enter a test Placement ID from [server.asynchads.com](https://server.asynchads.com), and click **Apply & Reload**.

## Sponsors(DEMO)

[![Sponsor](https://cdn.asynchads.com/nl/img/pl_90092ae99bfee101f939.png)](https://cdn.asynchads.com/nl/click/pl_90092ae99bfee101f939)   

[**PostgreSQL** — The world's most advanced open source database\. →](https://cdn.asynchads.com/click/pl_03676b99e0761405f4bd?channel=readme)

<a href="https://cdn.asynchads.com/click/pl_5e2b4a1c3ba69b191dcc?channel=readme"><img src="https://cdn.asynchads.com/card/pl_5e2b4a1c3ba69b191dcc?theme=dark&channel=readme" alt="Sponsored" width="600" height="250" style="display:block;max-width:100%;width:600px;height:250px;border:0;padding:12px;border-radius:8px;"></a>


[**AsynchAds** — A tiny tool to manage your sponsors and promote your own work in one place\. No cookies, no spying on visitors, →](https://cdn.asynchads.com/nl/click/pl_00669658c0ff71be1e11)


[![Sponsor](https://cdn.asynchads.com/nl/banner/pl_f39c7f281433e8486d0e.png)](https://cdn.asynchads.com/nl/click/pl_f39c7f281433e8486d0e)

## Bug Reports & Feedback

Found a browser compatibility quirk or edge case? Open an [Issue](https://github.com/AsynchAds/client-script/issues) to let us know. *(Note: Because this SDK is proprietary software, unsolicited code contributions and forks are not permitted without prior written permission.)*

- **Core Maintainer:** [@Salman-Dev-Coder](https://github.com/Salman-Dev-Coder)

## Copyright & Terms of Use

**© 2026 AsynchAds. All Rights Reserved.**

This repository is public strictly for security auditing and privacy verification. The source code, **AsynchAds™** name, logo, and brand assets are proprietary to AsynchAds.

Unauthorized copying, modification, redistribution, or use of this code or branding in derivative products is strictly prohibited without prior written permission and will be enforced through DMCA takedowns and legal action. See [LICENSE](./LICENSE) for full terms.
