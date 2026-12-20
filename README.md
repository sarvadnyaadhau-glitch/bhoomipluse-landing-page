# BHOOMIPLUSE Landing Page

A responsive, editorial-style landing page for BHOOMIPLUSE, an India-focused agricultural technology initiative. The primary product CTA opens the current SENSOTECH web experience.

## Design direction

The visual direction combines premium agricultural storytelling with a clearer product narrative:
- Cinematic Indian agricultural photography and a deep forest / lime palette.
- Strong typography, editorial spacing and a more varied page rhythm.
- A product-concept preview that explains SENSOTECH's data layers without pretending to show live readings.
- Explicit separation between soil sensor measurements and satellite observations.
- Responsive navigation, accessible controls and reduced-motion support.

The design was informed by public examples including Cropin, xarvio, DeHaat and the Cultiva Webflow template. The page does not copy their layouts or proprietary assets.

## Files
- `index.html` — semantic landing page, metadata, JSON-LD and product concept preview
- `styles.css` — responsive visual system and interactions
- `script.js` — accessible mobile navigation and current year
- `robots.txt` and `sitemap.xml` — crawler discovery
- `llms.txt` — concise, factual organization and product context for AI crawlers

## Deploy with Cloudflare Pages
1. Create a Pages project and connect this repository.
2. Framework preset: **None**.
3. Build command: leave blank.
4. Build output directory: `.` (repository root).
5. After the first successful deployment, add `bhoomipluse.com` as a custom domain in the Pages project and follow Cloudflare's DNS instructions.

The canonical URL and sitemap currently use `https://bhoomipluse.com/`. Confirm the custom domain and HTTPS are active before submitting the sitemap to search engines.

## Content accuracy
SENSOTECH is described as an evolving platform. The product preview is explicitly illustrative and contains no fabricated live values, farm readings, model confidence scores or customer metrics. Satellite imagery is not presented as a direct measurement of soil NPK, pH or EC. Add verified public contact details and validated metrics only after review.

## Photography credits
The site uses three illustrative editorial photographs from Unsplash, linked from the page:
- EqualStock — Indian farmer in an agricultural field near Nagpur, Maharashtra.
- Pranav Gavali — young seedling emerging from dark soil.
- Zoshua Colah — agricultural landscape near Kusur, Pune district, Maharashtra.

Photos are used under the Unsplash License. They are representative editorial imagery, not photographs of BHOOMIPLUSE customers, staff, or SENSOTECH sensor test results.
