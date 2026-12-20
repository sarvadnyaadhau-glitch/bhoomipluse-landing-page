# BHOOMIPLUSE — Official Landing Page

Premium, responsive website for BHOOMIPLUSE, an Indian agricultural technology initiative. The primary product CTA opens the current SENSOTECH web experience.

## Experience direction

The current design is a product-led AgTech brand experience:
- A five-part, full-screen scroll-led image banner sequence. The primary navigation overlays the banner imagery; the full-screen banners progressively reveal from the bottom edge as users scroll, with staggered text and image movement. The scenes cover satellite observation, ground sensing, farmer crop photography, mobile field context and the SENSOTECH platform.
- A SENSOTECH platform story that explains the relationship between ground measurements, remote observations, weather context and AI-assisted interpretation.
- An accessible interactive data-layer explainer.
- India-first brand positioning, founder story, FAQ, SEO and structured metadata.
- Site-wide scroll choreography: full-screen sticky image chapters, staggered section reveals, image parallax, a reading-progress line, active navigation, responsive motion and reduced-motion handling.

The information architecture was informed by public product storytelling patterns from Cropin, CropX, OneSoil and DeHaat. The site uses its own content, visual system and code; it does not copy their proprietary designs or assets.

## Files
- `index.html` — semantic page, metadata, JSON-LD and interface content.
- `styles.css` — responsive visual design and interaction states.
- `script-v2.js` — current navigation, data-layer tabs, 3D scene loading, and scroll-driven editorial chapters.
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


## Photography
- The top of the site uses five scroll-led photographs: Sentinel-1 SAR farmland imagery, a soil probe in the ground, a farmer photographing a crop, a farmer checking a plant with a phone, and an aerial farm view.
- These are illustrative references, not BHOOMIPLUSE customer farms, SENSOTECH field-test images, final hardware renders or screenshots of the SENSOTECH app.
- Sources, credits and license links are recorded in `ATTRIBUTIONS.md`.

## Design craft and attribution
This interface refinement uses the audit sequence and design principles from **Unslop** by Damir Sokolovsky, adapted under CC BY 4.0: https://github.com/heydamir/unslop

## Scroll-driven 3D experience

The "intelligence loop" section uses a lazily loaded, scroll-scrubbed Three.js WebGL scene to explain the relationship between ground measurements, satellite observations, local weather and AI-assisted interpretation. Three.js loads only as the section approaches the viewport; reduced-motion and Save-Data visitors receive a static SVG illustration. The scene is conceptual, not a live farm digital twin, sensor design or real data view.

The 3D module imports the pinned Three.js release from jsDelivr. If WebGL initialization fails or the module cannot load, the SVG fallback remains visible. Native document scrolling is retained; the site does not hijack or smooth-scroll the page.

Founder storytelling is principle-led rather than milestone-led: no dates, awards, credentials, customer counts, testimonials or personal origin claims are displayed unless separately verified and approved.

## Lower-page scroll storytelling

The lower half of the landing page continues the same editorial motion system:
- The four-source explainer uses tall, scroll-aware source selectors beside a pinned detail panel; users can still select a source by click or keyboard.
- Field context is presented as three chapters: soil and terrain, crop and season, and rainfall and water. The field principle card remains distinct from these contextual factors.
- The editorial photo gallery advances horizontally on desktop as the user scrolls vertically. It falls back to a normal image grid on mobile and when reduced motion is requested.
- The India-focus image stays in view while the three principles advance, with a matching visual index.
- The founder working approach uses a vertical evidence-led timeline; FAQ answers retain native HTML details/summary interaction.
- All scroll effects are progressive enhancements. Native page scrolling remains intact, and reduced-motion visitors retain readable static content.


## Search and AI-answer readiness

- Canonical URL, descriptive title and meta description, Open Graph and Twitter preview metadata.
- Schema.org JSON-LD for the organization, founder, website, web page, SENSOTECH and visible FAQ answers.
- `robots.txt` and `sitemap.xml` for crawler discovery; `llms.txt` provides a concise, factual site overview for compatible AI systems.
- Visible question-and-answer content, founder identity, public contact details and explicit product/data limitations support answer-engine and generative-search understanding.
- These technical and editorial foundations improve clarity and discoverability; they do not guarantee rankings, indexing or citations by search/AI systems.
