/*!
 * AsynchAds Client SDK v1.0
 * Copyright © 2026 AsynchAds. All Rights Reserved.
 * Proprietary & Confidential. Viewing/auditing permitted; copying, modifying,
 * or redistributing without prior written permission is strictly prohibited.
 */

(function () {
  if (window.__asynchads_initialized) return;
  window.__asynchads_initialized = true;

  const firedImpressionIds = new Set();
  const inMemoryFrequency = new Map();
  let localFrequencyUnavailable = false;
  const scriptElement = document.currentScript;
  const scriptOrigin = (() => {
    try {
      return scriptElement ? new URL(scriptElement.src).origin : "";
    } catch (e) {
      return "";
    }
  })();
  const defaultEngineOrigin = "https://cdn.asynchads.com";

  function configuredEngineOrigin(element) {
    if (!element || typeof element.getAttribute !== "function") return "";
    const configured = element.getAttribute("data-api-origin") ||
      element.getAttribute("data-engine-origin");
    if (!configured) return "";
    try {
      const url = new URL(configured);
      if (url.protocol !== "https:" &&
          !(url.protocol === "http:" && url.hostname === "localhost")) return "";
      return url.origin;
    } catch (e) {
      return "";
    }
  }

  function isTrustedScriptOrigin(origin) {
    if (!origin) return false;
    try {
      const url = new URL(origin);
      return (url.protocol === "https:" &&
          (url.hostname.endsWith(".asynchads.com") || url.hostname === "localhost")) ||
        (url.protocol === "http:" && url.hostname === "localhost");
    } catch (e) {
      return false;
    }
  }

  const engineOrigin = configuredEngineOrigin(scriptElement) ||
    (isTrustedScriptOrigin(scriptOrigin) ? scriptOrigin : defaultEngineOrigin);

  function sendTrackingBeacon(url, payload, origin = engineOrigin) {
    let trackingUrl;
    let body = payload;
    try {
      trackingUrl = new URL(url);
      if (!body) {
        body = {
          p: trackingUrl.searchParams.get("pub_id"),
          c: trackingUrl.searchParams.get("campaign_id"),
          n: trackingUrl.searchParams.get("nonce"),
          s: trackingUrl.searchParams.get("sig"),
          t: trackingUrl.searchParams.get("ts")
        };
      }
    } catch (error) {
      console.warn("AsynchAds: invalid tracking URL.", error);
      return;
    }

    if (!["/v", "/api/v1/telemetry/view"].includes(trackingUrl.pathname) ||
        !body || !body.p || !body.c || !body.n || !body.s || !body.t) {
      console.warn("AsynchAds: tracking request is missing required parameters.");
      return;
    }

    const endpoint = `${origin}${trackingUrl.pathname}`;
    const requestBody = new Blob([JSON.stringify(body)], { type: "application/json" });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(endpoint, requestBody)) return;
    } catch (error) {
      console.warn("AsynchAds: sendBeacon failed; falling back to fetch.", error);
    }

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: requestBody,
      keepalive: true,
      referrerPolicy: "strict-origin-when-cross-origin"
    }).catch(error => {
      console.warn("AsynchAds: tracking request failed.", error);
    });
  }

  function readFrequencyLedger(noStorage) {
    if (noStorage || localFrequencyUnavailable) {
      return Object.fromEntries(inMemoryFrequency);
    }
    try {
      const raw = localStorage.getItem('_a_freq');
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      return Object.fromEntries(Object.entries(parsed).filter(([, entry]) =>
        entry &&
        typeof entry === 'object' &&
        !Array.isArray(entry) &&
        Number.isFinite(entry.count) &&
        entry.count >= 0 &&
        Number.isFinite(entry.ts)
      ));
    } catch (e) {
      localFrequencyUnavailable = true;
      return Object.fromEntries(inMemoryFrequency);
    }
  }

  function writeFrequencyLedger(ledger, noStorage) {
    if (noStorage || localFrequencyUnavailable) {
      inMemoryFrequency.clear();
      Object.entries(ledger).forEach(([id, entry]) => inMemoryFrequency.set(id, entry));
      return;
    }
    try {
      localStorage.setItem('_a_freq', JSON.stringify(ledger));
    } catch (e) {
      localFrequencyUnavailable = true;
      inMemoryFrequency.clear();
      Object.entries(ledger).forEach(([id, entry]) => inMemoryFrequency.set(id, entry));
    }
  }

  function getExcludedCampaigns(maxPerDay = 3, noStorage = false) {
    const ledger = readFrequencyLedger(noStorage);
    const now = Date.now();
    const day = 86400000;
    return Object.keys(ledger).filter(cmpId =>
      now - ledger[cmpId].ts < day && ledger[cmpId].count >= maxPerDay
    );
  }

  function recordImpression(campaignId, noStorage = false) {
    try {
      if (!campaignId || campaignId === 'house_ad') return;
      const ledger = readFrequencyLedger(noStorage);
      const now = Date.now();
      const day = 86400000;
      Object.keys(ledger).forEach(id => {
        const entry = ledger[id];
        if (!entry || !Number.isFinite(entry.ts) || now - entry.ts >= day) {
          delete ledger[id];
        }
      });
      const current = ledger[campaignId] || { count: 0, ts: now };
      const expired = !Number.isFinite(current.ts) || now - current.ts >= day;
      ledger[campaignId] = {
        count: expired ? 1 : current.count + 1,
        ts: expired ? now : current.ts
      };
      writeFrequencyLedger(ledger, noStorage);
    } catch (e) {}
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch (e) {
      return "";
    }
  }

  function getClickRedirectUrl(value, origin = engineOrigin) {
    try {
      const url = new URL(value);
      if (
        url.protocol !== "https:" ||
        !["/a", "/c"].includes(url.pathname)
      ) return "";
      return `${origin}${url.pathname}${url.search}${url.hash}`;
    } catch (e) {
      return "";
    }
  }

  function isOpaqueColor(color) {
    if (!color || color === "transparent") return false;
    const rgba = color.match(/^rgba\([^)]*,\s*([\d.]+)(%)?\s*\)$/i);
    if (rgba) return rgba[2] ? Number(rgba[1]) >= 100 : Number(rgba[1]) >= 1;
    const modernAlpha = color.match(/\/\s*([\d.]+)(%)?\s*\)$/);
    if (modernAlpha) {
      const alpha = Number(modernAlpha[1]);
      return modernAlpha[2] ? alpha >= 100 : alpha >= 1;
    }
    return true;
  }

  function getHostBackgroundColor(container) {
    for (let element = container; element; element = element.parentElement) {
      const backgroundColor = window.getComputedStyle(element).backgroundColor;
      if (isOpaqueColor(backgroundColor)) return backgroundColor;
    }
    return "";
  }

  function applyHostTheme(container, rendered) {
    const hostStyle = window.getComputedStyle(container);
    if (hostStyle.color) rendered.style.color = hostStyle.color;
    if (hostStyle.fontFamily) rendered.style.fontFamily = hostStyle.fontFamily;
    const backgroundColor = getHostBackgroundColor(container);
    if (backgroundColor) rendered.style.backgroundColor = backgroundColor;
  }

  function hydrateComponent() {
    const selector = "[data-asynch-id]:not([data-loaded]), #AA-container:not([data-loaded])";
    document.querySelectorAll(selector).forEach(container => {
      const containerEngineOrigin = configuredEngineOrigin(container) || engineOrigin;
      const pubId = container.getAttribute("data-asynch-id") || container.getAttribute("data-pub-id");
      const placementId = container.getAttribute("data-placement-id");
      const format = container.getAttribute("data-asynch-format") || container.getAttribute("data-format") || "card";
      const noStorage = container.getAttribute("data-no-storage") === "true" ||
        (window.AsynchAdsConfig && window.AsynchAdsConfig.noStorage === true);
      if (!pubId && !placementId) return;
      const previewRequested = (() => {
        try {
          return new URLSearchParams(window.location.search).get("asynch_preview") === "1";
        } catch (e) {
          return false;
        }
      })();

      container.setAttribute("data-loaded", "true");

      if (!document.getElementById("asynchads-css")) {
        const linkElem = document.createElement("link");
        linkElem.id = "asynchads-css";
        linkElem.rel = "stylesheet";
        linkElem.href = `${containerEngineOrigin}/styles.css`;
        linkElem.referrerPolicy = "strict-origin-when-cross-origin";
        document.head.appendChild(linkElem);
      }

      const excluded = getExcludedCampaigns(3, noStorage);
      const excludeParam = excluded.length ? `&exclude=${encodeURIComponent(excluded.join(','))}` : '';
      const previewParam = previewRequested ? "asynch_preview=1" : "";
      const renderUrl = placementId
        ? `${containerEngineOrigin}/serve/${encodeURIComponent(placementId)}?${new URLSearchParams({
            format,
            ...(previewParam ? { asynch_preview: "1" } : {})
          })}`
        : `${containerEngineOrigin}/v1/cdn/render?pub_id=${encodeURIComponent(pubId)}&format=${encodeURIComponent(format)}${excludeParam}${previewParam ? `&${previewParam}` : ""}`;

      fetch(renderUrl, {
        referrerPolicy: "strict-origin-when-cross-origin"
      })
        .then(res => res.status === 200 ? res.json() : null)
        .then(ad => {
          if (!ad) {
            container.style.display = "none";
            return;
          }
          if (ad.empty === true) {
            container.replaceChildren();
            container.style.display = "none";
            return;
          }

          if (ad.diagnosticPreview === true) {
            const preview = document.createElement("div");
            preview.className = "ui-content-card aa-setup-preview";
            preview.setAttribute("role", "status");
            preview.textContent = ad.message || "AsynchAds Connected — Activate a campaign in your dashboard to go live.";
            preview.style.boxSizing = "border-box";
            preview.style.width = "min(330px, 100%)";
            preview.style.maxWidth = "100%";
            preview.style.padding = "12px 14px";
            preview.style.border = "1px solid #28543d";
            preview.style.borderRadius = "8px";
            preview.style.background = "rgba(12, 23, 17, .92)";
            preview.style.color = "#b7c8bd";
            preview.style.font = "500 13px/1.5 system-ui, sans-serif";
            preview.style.textAlign = "center";
            container.replaceChildren(preview);
            container.style.display = "";
            return;
          }

          const campaignUrl = getClickRedirectUrl(ad.clickUrl, containerEngineOrigin);
          const destinationUrl = safeHttpUrl(ad.destinationUrl);
          const imageUrl = safeHttpUrl(ad.image);
          const tenantFallback = ad.tenantFallback === true;
          const layoutConfig = ad.layoutConfig && typeof ad.layoutConfig === "object"
            ? ad.layoutConfig
            : {};
          if (ad.autoResponsive === true ||
              (placementId && layoutConfig.responsive !== false)) {
            container.setAttribute("data-aa-auto-fit", "true");
            container.style.containerType = "inline-size";
          }
          const textOnlyNative = !imageUrl &&
            ["card", "inline"].includes(format) &&
            ad.adFormat !== "image";
          if ((!imageUrl && !tenantFallback && !textOnlyNative) || !destinationUrl ||
              (tenantFallback && !["card", "inline"].includes(format))) {
            container.style.display = "none";
            return;
          }
          const attribution = (className, label) => {
            const linkElem = document.createElement("a");
            linkElem.href = "https://asynchads.com";
            linkElem.target = "_blank";
            linkElem.rel = "noopener";
            linkElem.className = className;

            if (label) {
              linkElem.append(document.createTextNode(label));
            }

            const openingBracket = document.createElement("span");
            openingBracket.className = "brand-bracket";
            openingBracket.textContent = "<";
            const brandName = document.createElement("span");
            brandName.className = "brand-asynch";
            brandName.textContent = "Asynch";
            const closingBracket = document.createElement("span");
            closingBracket.className = "brand-bracket";
            closingBracket.textContent = ">";
            linkElem.append(openingBracket, brandName, closingBracket);

            return linkElem;
          };

          const poweredByBadge = () => {
            const badge = attribution("ui-content-powered-by", "Ads by ");
            badge.style.display = "block";
            badge.style.marginTop = "4px";
            badge.style.color = "#9ca3af";
            badge.style.fontFamily = "system-ui, sans-serif";
            badge.style.fontSize = "10px";
            badge.style.lineHeight = "1.2";
            badge.style.opacity = "0.75";
            badge.style.textAlign = "right";
            badge.style.textDecoration = "none";
            badge.style.alignSelf = "flex-end";
            return badge;
          };

          const image = (src, alt, className) => {
            const element = document.createElement("img");
            element.src = safeHttpUrl(src) || imageUrl;
            element.alt = alt || "";
            element.className = className;
            return element;
          };

          const link = className => {
            const element = document.createElement("a");
            element.href = campaignUrl || destinationUrl;
            element.target = "_blank";
            element.rel = "noopener sponsored nofollow";
            element.referrerPolicy = campaignUrl ? "strict-origin-when-cross-origin" : "no-referrer";
            element.className = className;
            return element;
          };

          const applyLayoutConfig = element => {
            const style = element.style;
            const width = layoutConfig.width === "100%"
              ? "100%"
              : Number.isFinite(layoutConfig.width) ? `${layoutConfig.width}px` : "";
            const maxWidth = layoutConfig.maxWidth || width;
            style.width = width;
            style.maxWidth = layoutConfig.responsive === false || maxWidth === "auto"
              ? maxWidth
              : `min(${maxWidth}, 100%)`;
            style.minHeight = layoutConfig.minHeight || "";
            style.borderRadius = layoutConfig.borderRadius || "8px";
            style.padding = layoutConfig.padding || "12px";
            style.flexDirection = layoutConfig.direction === "horizontal" ? "row" : "column";
            if (layoutConfig.theme === "dark") {
              style.backgroundColor = "#111827";
              style.color = "#f9fafb";
            } else if (layoutConfig.theme === "light") {
              style.backgroundColor = "#ffffff";
              style.color = "#111827";
            }
            const colors = layoutConfig.theme === "custom" ? layoutConfig.customColors || {} : {};
            if (colors.bg) style.backgroundColor = colors.bg;
            if (colors.text) style.color = colors.text;
            if (colors.border) style.borderColor = colors.border;
            if (style.setProperty) {
              if (colors.bg) style.setProperty("--aa-bg", colors.bg);
              if (colors.text) style.setProperty("--aa-text", colors.text);
              if (colors.border) style.setProperty("--aa-border", colors.border);
              if (colors.accent) style.setProperty("--aa-accent", colors.accent);
            }
          };
          const hasExplicitBranding = typeof ad.showBranding === "boolean";
          const shouldShowBranding = hasExplicitBranding
            ? ad.showBranding
            : ad.watermark === true ||
              (layoutConfig.showBranding !== false && !ad.removeBranding);
          let rendered;
          if (ad.adFormat === "image") {
            rendered = document.createElement("div");
            rendered.className = "ui-content-display-banner";
            const campaignLink = link("ui-content-display-banner-link");
            const bannerImage = image(ad.image, ad.title, "ui-content-display-banner-image");
            if (Number.isFinite(layoutConfig.width) && Number.isFinite(layoutConfig.height)) {
              bannerImage.width = layoutConfig.width;
              bannerImage.height = layoutConfig.height;
            }
            bannerImage.style.width = "100%";
            bannerImage.style.height = layoutConfig.responsive !== false ||
              layoutConfig.height === "auto" || !layoutConfig.height
              ? "auto"
              : `${layoutConfig.height}px`;
            bannerImage.style.aspectRatio = Number.isFinite(layoutConfig.width) &&
              Number.isFinite(layoutConfig.height)
              ? `${layoutConfig.width} / ${layoutConfig.height}`
              : "";
            bannerImage.style.objectFit = layoutConfig.objectFit === "contain" ? "contain" : "cover";
            campaignLink.append(bannerImage);
            rendered.append(campaignLink);
            if (shouldShowBranding) {
              const badge = attribution("ui-content-display-badge", "Ads by ");
              badge.setAttribute("aria-label", "Ads by Asynch");
              rendered.append(badge);
            } else {
              const badge = document.createElement("span");
              badge.className = "ui-content-display-badge";
              badge.textContent = "Sponsored";
              rendered.append(badge);
            }
            applyLayoutConfig(rendered);
          } else if (format === "card") {
            rendered = document.createElement("div");
            rendered.className = "ui-content-card";
            const sponsored = document.createElement("span");
            sponsored.className = "ui-content-sponsored";
            sponsored.textContent = tenantFallback ? "PROMOTION" : "SPONSORED";
            const campaignLink = link("ui-content-link");
            campaignLink.style.flexDirection = layoutConfig.direction === "horizontal" ? "row" : "column";
            campaignLink.setAttribute("aria-label", `Sponsored: ${ad.title || "advertisement"}`);
            if (imageUrl && layoutConfig.imageWidth !== 0) {
              const icon = image(ad.image, ad.title,
                ad.campaignId === "house_ad" ? "ui-content-image ui-content-house-image" : "ui-content-image");
              if (Number.isFinite(layoutConfig.imageWidth)) icon.style.width = `${layoutConfig.imageWidth}px`;
              if (Number.isFinite(layoutConfig.imageHeight)) icon.style.height = `${layoutConfig.imageHeight}px`;
              campaignLink.append(icon);
            }
            const content = document.createElement("div");
            content.className = "ui-content-body";
            const title = document.createElement("span");
            title.className = "ui-content-title";
            title.textContent = ad.title || "";
            title.title = ad.title || "";
            const description = document.createElement("p");
            description.className = "ui-content-description";
            description.textContent = ad.description || "";
            description.title = ad.description || "";
            const callToAction = document.createElement("span");
            callToAction.className = "ui-content-card-cta";
            callToAction.textContent = layoutConfig.ctaText || (ad.campaignId === "house_ad"
              ? "→ asynchads.com"
              : tenantFallback ? "Try free →" : "Learn more →");
            content.append(title, description, callToAction);
            campaignLink.append(content);
            rendered.append(sponsored, campaignLink);
            if (!hasExplicitBranding && (ad.campaignId === "house_ad" || shouldShowBranding)) {
              rendered.append(attribution("ui-content-attribution", "Ads by "));
            }
          } else if (format === "inline") {
            rendered = document.createElement("div");
            rendered.className = "ui-content-inline";
            const campaignLink = link("ui-content-inline-link");
            campaignLink.style.flexDirection = layoutConfig.direction === "vertical" ? "column" : "row";
            const badge = document.createElement("span");
            badge.className = "badge-promoted";
            badge.textContent = tenantFallback ? "Promo" : "Sponsor";
            const text = document.createElement("span");
            text.className = "ui-content-inline-body";
            const title = document.createElement("span");
            title.className = "ui-content-title ui-content-inline-title";
            title.textContent = ad.title || "";
            const description = document.createElement("span");
            description.className = "ui-content-description";
            description.textContent = ad.description ? ` — ${ad.description}` : "";
            text.append(title, description);
            campaignLink.setAttribute("aria-label", `Sponsored: ${ad.title || "advertisement"}`);
            campaignLink.append(badge);
            if (imageUrl && layoutConfig.imageWidth !== 0) {
              const inlineImage = image(ad.image, ad.title,
                ad.campaignId === "house_ad"
                  ? "ui-content-inline-image ui-content-house-image"
                  : "ui-content-inline-image");
              if (Number.isFinite(layoutConfig.imageWidth)) inlineImage.style.width = `${layoutConfig.imageWidth}px`;
              if (Number.isFinite(layoutConfig.imageHeight)) inlineImage.style.height = `${layoutConfig.imageHeight}px`;
              campaignLink.append(inlineImage);
            }
            if (ad.campaignId === "house_ad") {
              description.textContent += " → asynchads.com";
            }
            campaignLink.append(text);
            rendered.append(campaignLink);
            if (!hasExplicitBranding && (ad.campaignId === "house_ad" || shouldShowBranding)) {
              rendered.append(attribution("ui-content-attribution-sm", "Ads by "));
            }
          } else if (format === "banner") {
            rendered = document.createElement("div");
            rendered.className = "ui-content-banner";
            const campaignLink = link("ui-content-graphic-box");
            const picture = document.createElement("picture");
            const source = document.createElement("source");
            source.srcset = safeHttpUrl(ad.mobileImg) || imageUrl;
            source.media = "(max-width: 480px)";
            picture.append(source, image(ad.desktopImg || ad.image, ad.title, "ui-content-graphic"));
            campaignLink.append(picture);
            rendered.append(campaignLink);
            if (!hasExplicitBranding && (ad.campaignId === "house_ad" || shouldShowBranding)) {
              rendered.append(attribution("ui-content-attribution", "Ads by "));
            }
          } else {
            container.style.display = "none";
            return;
          }
          if (hasExplicitBranding && shouldShowBranding && format !== "banner" &&
              ad.adFormat !== "image") {
            const badge = poweredByBadge();
            if (format === "inline") {
              rendered.style.flexWrap = "wrap";
              badge.style.flexBasis = "100%";
            }
            rendered.append(badge);
          }
          applyHostTheme(container, rendered);
          if (placementId && ad.adFormat !== "image") applyLayoutConfig(rendered);
          container.replaceChildren(rendered);

          if (ad.impressionBeacon) {
            const fireImpression = () => logViewMetric(ad, noStorage, containerEngineOrigin);

            if ("IntersectionObserver" in window) {
              const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                  if (entry.isIntersecting) {
                    fireImpression();
                    observer.disconnect();
                  }
                });
              }, { threshold: 0.01 });

              observer.observe(container);
            } else {
              fireImpression();
            }
          }
        })
        .catch(() => {
          container.style.display = "none";
        });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydrateComponent);
  } else {
    hydrateComponent();
  }

  function logViewMetric(ad, noStorage, origin = engineOrigin) {
    const impressionId = ad.impressionId || (ad.impressionPayload && ad.impressionPayload.n) || ad.impressionBeacon;
    if (firedImpressionIds.has(impressionId)) return;
    firedImpressionIds.add(impressionId);
    if (ad.campaignId) recordImpression(ad.campaignId, noStorage);
    sendTrackingBeacon(ad.impressionBeacon, ad.impressionPayload, origin);
  }

  window.AsynchAdsInit = hydrateComponent;
  window.hydrateComponent = hydrateComponent;
})();

//© 2026 AsynchAds. All Rights Reserved.
