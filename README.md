# &lt;Asynch&gt; Ads — Client SDK

The official lightweight (~4.5KB Brotli), zero-cookie client SDK and local test playground for AsynchAds — privacy-first ad-serving infrastructure for direct sponsorships across developer blogs, documentation sites, newsletters, and GitHub READMEs.

## What's Inside

- **`content.js`** — Zero-dependency vanilla JS tag that renders `card`, `inline`, and `banner` placements, inherits host site typography/colors, tracks viewable impressions via `IntersectionObserver` + `sendBeacon`, and enforces client-side frequency caps.
- **`styles.css`** — Default stylesheet for `.ui-content-card`, `.ui-content-inline`, and `.ui-content-banner` units.
- **`playground.html`** — Interactive local test harness for testing dark/light host themes, Custom CNAME origins, diagnostic previews, and `data-no-storage` mode.

## Quick Embed (Production)

Drop a placement container and the async script anywhere on your page (or serve `content.js` from your own Custom CNAME subdomain for ad-blocker resilience):

```html
<div data-placement-id="YOUR_PLACEMENT_ID" data-asynch-format="card"></div>
<script src="https://cdn.asynchads.com/content.js" defer></script>
```

### Strict Zero-Storage Mode (UK/EU ePrivacy)

By default, `content.js` uses zero cookies and stores only a local 24-hour campaign frequency counter (`_a_freq`) in `localStorage`. To disable all device storage and keep frequency caps strictly in memory:

```html
<div
  data-placement-id="YOUR_PLACEMENT_ID"
  data-asynch-format="card"
  data-no-storage="true"
></div>
<script src="https://cdn.asynchads.com/content.js" defer></script>
```

## Running the Local Playground

1. Clone this repository:
   ```bash
   git clone (https://github.com/AsynchAds/client-script.git)
   cd client-script
   ```
2. Serve the folder over HTTP (required so `fetch()` and relative `./styles.css` resolve cleanly):
   ```bash
   npx serve .
   # or: python3 -m http.server 8080
   ```
3. Open `http://localhost:8080/playground.html`, enter a test Placement ID from(https://server.asynchads.com), and click **Apply & Reload**.

## Featured on 
[![AsynchAds on DevHunt](https://devhunt.org/badge/asynchads.svg)](https://devhunt.org/tool/asynchads)    [![AsynchAds Server](https://peerlist.io/api/v1/projects/embed/PRJHQ7ML8GMQJ8NMN2DBOJ7OQRQD76?showUpvote=false&theme=dark)](https://peerlist.io/asynchads/project/asynchads-server)


## Sponsors(DEMO)
[![Sponsor](https://cdn.asynchads.com/nl/img/pl_90092ae99bfee101f939.png)](https://cdn.asynchads.com/nl/click/pl_90092ae99bfee101f939)   


[**Sample Sponsor** — Your sponsor placement looks this clean →](https://cdn.asynchads.com/nl/click/pl_00669658c0ff71be1e11)


[![Sponsor](https://cdn.asynchads.com/nl/banner/pl_f39c7f281433e8486d0e.png)](https://cdn.asynchads.com/nl/click/pl_f39c7f281433e8486d0e)
 
## Contributing

Pull requests improving browser compatibility, framework wrappers (React, Next.js, Astro, Vue), ad-blocker resilience, and edge-case test coverage are welcome!

- **Core Maintainer:** [@Salman-Dev-Coder](https://github.com/Salman-Dev-Coder)
- **SDK & Testing Collaborator:** [@rayhankhilji](https://github.com/rayhankhilji) (fixed 24-hour frequency window & `data-no-storage` in-memory mode)


## License
MIT License — free to inspect and audit.
