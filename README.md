# BHOOMIPLUSE — Official Landing Page

Premium, responsive website for BHOOMIPLUSE, an Indian agricultural technology initiative. The primary product CTA opens the current SENSOTECH web experience.

## Experience direction

The current design is a product-led AgTech brand experience:
- A split editorial hero with real agricultural photography and a product-direction panel.
- A SENSOTECH platform story that explains the relationship between ground measurements, remote observations, weather context and AI-assisted interpretation.
- An accessible interactive data-layer explainer.
- India-first brand positioning, founder story, FAQ, SEO and structured metadata.
- Responsive navigation, viewport transitions, keyboard support and reduced-motion handling.

The information architecture was informed by public product storytelling patterns from Cropin, CropX, OneSoil and DeHaat. The site uses its own content, visual system and code; it does not copy their proprietary designs or assets.

## Files
- `index.html` — semantic page, metadata, JSON-LD and interface content.
- `styles.css` — responsive visual design and interaction states.
- `script.js` — navigation, interactive data-layer tabs, scroll reveals and active-section states.
- `robots.txt`, `sitemap.xml` — crawler discovery.
- `llms.txt` — factual organization and product context for AI crawlers.

## Cloudflare Pages
- Framework preset: None.
- Build command: blank.
- Build output directory: `.` (repository root).
- Custom domain: `bhoomipluse.com`.

## Accuracy and trust
SENSOTECH is described as an evolving platform. All interface visuals are illustrative and do not display fabricated readings, customer numbers, model confidence scores or performance claims. Satellite imagery is not presented as a direct measurement of soil NPK, pH or EC. Add only verified public contacts and validated claims.

## Photography credits
- EqualStock — Indian farmer in an agricultural field near Nagpur, Maharashtra.
- Zoshua Colah — agricultural landscape near Kusur, Pune district, Maharashtra.
- Pranav Gavali — young seedling emerging from dark soil.

Photographs are used under the Unsplash License and are representative editorial imagery, not photographs of BHOOMIPLUSE customers, staff or SENSOTECH field tests.


## 3D visual layer
- `scene.js` renders interactive 3D agricultural field and soil cutaway scenes with Three.js.
- The scenes are generated as real-time WebGL geometry: crops, visible root systems, soil strata, and a conceptual sensor probe.
- No generated chat image or flattened website screenshot is used as the 3D experience.
- Three.js is loaded as a pinned browser module from jsDelivr. Browsers without WebGL receive a readable fallback message.
- Scene labels explicitly mark the visual as conceptual, not live sensor or satellite data.


## Visual asset notes
- The interactive Three.js cutaways now use Poly Haven's CC0 "Dirt" PBR material maps for albedo, OpenGL normal and roughness, loaded as browser textures with a procedural colour fallback.
- The 3D sensor is a conceptual SENSOTECH device visual, not a dimensional/engineering render of the final hardware.
- The field photo mosaic uses Unsplash images under the Unsplash License. Credits and source pages are recorded in `ATTRIBUTIONS.md`.


## Design craft and attribution
This interface refinement uses the audit sequence and design principles from **Unslop** by Damir Sokolovsky, adapted under CC BY 4.0: https://github.com/heydamir/unslop
