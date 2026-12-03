                                                      (DEMO)Sponsored 
[![Sponsor](https://cdn.asynchads.com/nl/banner/pl_14209da139eb01a293dfd6a1.png)](https://cdn.asynchads.com/nl/click/pl_14209da139eb01a293dfd6a1)

# AsynchAds Client Script (`content.js`)

The lightweight, zero-cookie client-side script used to render contextual sponsorships on publisher websites.

We keep our client script publicly auditable so developers, open-source maintainers, and security teams can inspect every line of code before adding it to their sites.

## Ethical Standards & User Respect
- **We Respect Ad Blockers:** If a visitor uses an ad blocker (like uBlock Origin or Brave Shields), our script fails silently and hides the container cleanly. We never write evasion scripts, proxy workarounds, or retry loops to bypass user preferences.
- **Zero Cookies & Optional Zero-Storage Mode (UK/EU Ready):** Does not set tracking cookies, track users across websites, or collect personal data. By default, frequency capping (`max 3 views` within a fixed 24-hour window from first impression) uses a simple local campaign counter in `localStorage` (`_a_freq`). For strict UK/EU ePrivacy compliance with zero device storage, set `data-no-storage="true"` on the container (or `window.AsynchAdsConfig = { noStorage: true }`) to use an in-memory session map only.
- **Respecting Everyone:** Built to support independent creators and open-source maintainers without compromising the privacy or browsing experience of their visitors.

## Security & Performance Guarantees
- **XSS-Safe DOM Rendering:** Builds all ad containers strictly using `document.createElement` and `textContent`—never `innerHTML`.
- **Strict HTTPS Enforcement:** Validates all destination URLs, tracking beacons, and image assets to ensure they use `https://` before rendering.
- **Lightweight & Non-Blocking:** Loads asynchronously (`async`) with zero external dependencies (~4.0 KB Brotli-compressed over the wire) so it never blocks page rendering or hurts Core Web Vitals.
- **True Viewability:** Uses the native browser `IntersectionObserver` API to record an impression only when the ad container enters the viewport.

## Quick Integration

Add a container element where you want the sponsorship to appear, followed by the async script tag:

```html
<div id="AA-container" data-pub-id="YOUR_PUBLISHER_ID" data-format="card"></div>
<script src="https://cdn.asynchads.com/content.js" async></script>
```

### Optional Attributes & Configuration
- `data-format` (`data-asynch-format`):
  - `card` — Standard sidebar or footer card with image, title, and description.
  - `inline` — Compact single-row text and icon placement for documentation or blog posts.
  - `banner` — Responsive image banner (`desktopImg` / `mobileImg`).
- `data-no-storage="true"` — Disables `localStorage` (`_a_freq`) completely and keeps frequency capping in memory only. You can also enable this globally before loading the script:
  ```html
  <script>window.AsynchAdsConfig = { noStorage: true };</script>
  ```

## Single Page Applications (React, Next.js, Vue)

For client-side route transitions where containers mount after initial page load, re-run hydration manually:

```javascript
window.AsynchAdsInit?.();
```

## Architecture Overview
1. **Hydration:** On `DOMContentLoaded` (or immediately if the DOM is ready), the script locates unhydrated containers (`#AA-container` or `[data-asynch-id]`) and injects the base stylesheet (`styles.css`).
2. **Contextual Fetch:** Requests an active campaign from `https://cdn.asynchads.com` using only the `pub_id` (or `placementId`), `format`, and locally excluded campaign IDs.
3. **Telemetry:** Uses `navigator.sendBeacon` (with a `fetch` `keepalive` fallback) to record verified views and clicks without slowing down outbound navigation.

## License
MIT License — free to inspect, audit, and use with your AsynchAds publisher account.
