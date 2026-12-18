/**
 * ============================================================================
 *  DEVIRO — Digital product, interactive web & architectural visualization
 *  Single-file React + Tailwind CSS site.
 *
 *  • Requires React 18+ and Tailwind CSS (v3 or v4). No other dependencies.
 *  • Local assets: drop images into /public/img/... using the paths in PROJECTS
 *    and STUDIO below. Every image has a built-in illustrated fallback, so the
 *    site renders cleanly before real photography/renders are added.
 *  • To add a project: append an object to PROJECTS. Layout, filters, cards and
 *    the case-study viewer are all driven from that config.
 *  • Motion: one requestAnimationFrame scroll loop (transform/opacity only) +
 *    IntersectionObserver reveals. Fully disabled under prefers-reduced-motion.
 *  • No cookies, localStorage or tracking. The inquiry form composes a mailto:.
 * ============================================================================
 */
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

/* ----------------------------------------------------------------------------
 * 1. STUDIO CONFIG
 * ------------------------------------------------------------------------- */
const STUDIO = {
  name: "Deviro",
  email: "info.deviro@gmail.com",
  location: "Paphos, Cyprus",
  group: "An ABH Group Company",
  positioning:
    "The interactive architecture studio of ABH Group: browser-based 3D showcases, visualization and websites for real estate developers and architects in Cyprus.",
  founder: {
    name: "Abdulla Abu Hani",
    role: "Founder & Lead Developer",
    portrait: "", // e.g. "assets/img/studio/abdulla-abu-hani.webp"; empty shows the Deviro mark
    bio: [
      "Building interactive web experiences since the age of 16, Abdulla founded Deviro to give property projects the same level of craft online that goes into their stone, timber and glass. He works directly with developers and architects from first prototype to launch.",
    ],
    core: ["HTML5", "CSS3", "JavaScript (ES6+)", "JSON", "Git / GitHub", "GSAP"],
    building: ["React.js", "Next.js", "Three.js", "Python"],
  },
};

/* ----------------------------------------------------------------------------
 * 2. PROJECTS CONFIG. Add new case studies here; nothing else needs changing.
 *
 *  Required: id, title, location, year, categories[], client, summary, cover
 *  Optional: specs[], materials[], site{}, levels[], views[], trees[],
 *            deliverables[], stack[], featured (bool), status, tagline, images{}
 *  Plan units: 1 unit = 0.1 m. The 3D model, key plan and camera framing are
 *  all generated from `levels`; renders + hotspots come from `views`.
 * ------------------------------------------------------------------------- */
/** Image path helper. All paths are relative, so the site works at
 *  https://USER.github.io/REPO/ and on a custom domain. */
const IMG = (id, file) => `assets/img/projects/${id}/${file}`;

const PROJECTS = [
  {
    id: "villa-elaia",
    featured: true,
    title: "Villa Elaia",
    location: "Cyprus",
    status: "Live showcase",
    liveUrl: "https://abdulla-abuhani.github.io/Villa-Elaia/",
    showcase: { label: "Scroll walkthrough", note: "Photographic scroll walkthrough with zone navigation. No real-time WebGL." },
    categories: ["Residential", "Private villa", "Scroll walkthrough"],
    client: { name: "ABH Group", role: "Developer · Digital experience by Deviro" },
    tagline: "A Mediterranean villa told as a cinematic, scroll-driven walkthrough.",
    summary:
      "Villa Elaia is a two-storey Mediterranean residence with a roof terrace, developed by ABH Group. Its live showcase moves from the arrival to the living room, infinity pool, primary suite and roof terrace through full-bleed photography, parallax camera motion and tappable material callouts, ending in a project enquiry.",
    features: [
      "Scroll-driven photo walkthrough",
      "Zone navigation: arrival, living, pool, suite, roof",
      "Tappable material callouts",
      "Side progress navigation",
      "Project enquiry form",
    ],
    figuresNote: "The building model on this page is an illustrative massing model made for this portfolio; room layouts are indicative.",
    cover: IMG("villa-elaia", "03-pool.webp"),
    images: { hero: IMG("villa-elaia", "01-arrival.webp") },
    specs: [
      { label: "Plot", value: "450", unit: "m²" },
      { label: "Footprint", value: "250", unit: "m²" },
      { label: "Levels", value: "2", unit: "floors + roof terrace" },
    ],
    materials: [
      { id: "travertine", name: "Travertine", tone: "#E4D7C1", texture: "stone", where: "Terraces, pool surround, drive, interior floors", note: "Warm, sun-bleached limestone that runs from the living room straight out to the pool terrace and keeps outdoor surfaces calm and light." },
      { id: "oak", name: "Oak", tone: "#B38D61", texture: "wood", where: "Slat cladding, joinery, bed wall, pergola", note: "Brushed oak brings warmth inside and out: vertical slats on the façade, full-height joinery and the roof pergola louvres." },
      { id: "glass", name: "Glass", tone: "#C4D6D4", texture: "glass", where: "Sliding walls, balustrades, dressing room", note: "Black-framed full-height sliders and frameless balustrades open every main space to the light and the sea horizon." },
    ],
    /** Site extents in plan units (1 unit = 0.1 m). 300 × 150 = 450 m² plot. */
    site: { w: 300, d: 150 },
    trees: [[8, 34], [8, 112], [150, 145], [226, 144], [294, 140]],
    levels: [
      {
        id: "ground", name: "Ground floor", short: "GF",
        zones: [
          { id: "living", label: "Living & dining", x: 20, y: 12.5, w: 110, h: 75, facade: "glass", floor: "travertine" },
          { id: "kitchen", label: "Kitchen", x: 130, y: 12.5, w: 90, h: 50, facade: "oak", floor: "travertine" },
          { id: "guest", label: "Guest suite", x: 130, y: 62.5, w: 90, h: 75, facade: "glass", floor: "oak" },
          { id: "entry", label: "Entry & stair", x: 20, y: 87.5, w: 110, h: 50, facade: "oak", floor: "travertine" },
          { id: "pool", label: "Pool terrace", x: 232, y: 18, w: 56, h: 114, kind: "pool" },
        ],
      },
      {
        id: "first", name: "First floor", short: "L1",
        zones: [
          { id: "master", label: "Primary suite", x: 20, y: 12.5, w: 100, h: 70, facade: "glass", floor: "oak" },
          { id: "bed2", label: "Bedroom 2", x: 120, y: 12.5, w: 100, h: 62.5, facade: "oak", floor: "oak" },
          { id: "bed3", label: "Bedroom 3", x: 120, y: 75, w: 100, h: 62.5, facade: "glass", floor: "oak" },
          { id: "study", label: "Stair & study", x: 20, y: 82.5, w: 100, h: 55, facade: "plaster", floor: "oak" },
        ],
      },
      {
        id: "roof", name: "Roof terrace", short: "RT", roof: true,
        zones: [
          { id: "terrace", label: "Roof terrace", x: 20, y: 12.5, w: 140, h: 125, kind: "terrace" },
          { id: "pergola", label: "Lounge pergola", x: 160, y: 12.5, w: 60, h: 70, kind: "pergola" },
          { id: "core", label: "Stair core", x: 160, y: 82.5, w: 60, h: 55, kind: "core", facade: "oak" },
        ],
      },
    ],
    views: [
      {
        id: "overview", label: "Overview", level: null, zones: [],
        image: IMG("villa-elaia", "01-arrival.webp"),
        alt: "Villa Elaia at golden hour: two-storey white villa with oak slat cladding, glass balustrades and olive trees",
        title: "The arrival",
        body: "Two crisp plastered volumes, warmed by vertical oak cladding and opened up with full-height glass, sit among olive trees and dry-stone walls. A frameless glass balustrade marks the roof terrace above.",
        facts: ["2 floors + roof terrace", "Oak slat cladding and frameless glass", "Travertine drive and terraces"],
        hotspots: [
          { id: "roof-glass", x: 30, y: 21, material: "glass", name: "Frameless roof balustrade", text: "Clear glass at roof level keeps the silhouette clean and the panorama open." },
          { id: "cladding", x: 36, y: 38, material: "oak", name: "Vertical oak cladding", text: "Brushed oak battens break up the plastered volumes and warm the façade as the sun drops." },
          { id: "sliders", x: 28, y: 66, material: "glass", name: "Black-framed sliders", text: "Full-height sliding glass opens the living room straight onto the garden terrace." },
          { id: "drive", x: 72, y: 85, material: "travertine", name: "Travertine drive", text: "Large-format travertine paving runs from the drive and carport to the front terrace." },
        ],
      },
      {
        id: "living", label: "Living", level: "ground", zones: ["living", "kitchen"],
        image: IMG("villa-elaia", "02-living.webp"),
        alt: "Open-plan living room with cream sofas, travertine floor, oak slat screen and white marble kitchen island",
        title: "Indoor-outdoor living",
        body: "One continuous room runs from the kitchen to the pool deck. Floor-to-ceiling black-framed sliders pull back so travertine, oak and marble read as a single surface opening onto the garden.",
        facts: ["Open-plan living, dining and kitchen", "Full-height glazing to the pool terrace", "Travertine carried from inside to out"],
        hotspots: [
          { id: "glass", x: 27, y: 40, material: "glass", name: "Black-framed sliding glass", text: "Slim minimal-frame sliders dissolve the corner of the room, so the garden and pool become part of the living space." },
          { id: "slats", x: 55, y: 34, material: "oak", name: "Vertical oak slats", text: "Brushed oak battens screen the kitchen without closing it off, and echo the slatted cladding on the façade." },
          { id: "island", x: 76, y: 61, material: null, name: "White marble island", text: "A waterfall-edge island in veined white marble, matched by a full-height splashback set into oak joinery." },
          { id: "floor", x: 46, y: 87, material: "travertine", name: "Honed travertine floor", text: "Large-format travertine laid without a threshold change, running straight out onto the pool terrace." },
        ],
      },
      {
        id: "pool", label: "Pool / Terrace", level: "ground", zones: ["pool"],
        image: IMG("villa-elaia", "03-pool.webp"),
        alt: "Turquoise infinity pool beside a sunken fire-pit lounge with the villa behind and the sea on the horizon",
        title: "Horizon & infinity pool",
        body: "The terrace steps down to an infinity edge that lines up with the sea. Beside it, a sunken lounge wraps a fire pit in built-in seating, sheltered by dry-stone walls and Mediterranean planting.",
        facts: ["Infinity-edge pool aligned to the sea view", "Sunken fire-pit lounge", "Dry-stone walls and drought-tolerant planting"],
        hotspots: [
          { id: "edge", x: 84, y: 70, material: null, name: "Infinity edge", text: "The water spills over a vanishing edge on the seaward side, so the pool surface appears to meet the horizon." },
          { id: "lounge", x: 60, y: 80, material: "travertine", name: "Sunken fire-pit lounge", text: "Built-in seating set below deck level around a linear fire pit, on a travertine terrace." },
          { id: "clad", x: 31, y: 45, material: "oak", name: "Oak slat cladding", text: "Vertical oak panels break up the plastered volumes and warm the façade in the evening light." },
          { id: "balustrade", x: 55, y: 18, material: "glass", name: "Roof terrace balustrade", text: "Frameless glass at roof level keeps the silhouette clean and the view uninterrupted." },
        ],
      },
      {
        id: "suite", label: "Suite", level: "first", zones: ["master"],
        image: IMG("villa-elaia", "04-suite.webp"),
        alt: "Primary bedroom with oak-panelled wall, cream bedding, sea-view balcony and glass dressing room",
        title: "Private sanctuary",
        body: "The primary suite sits behind a full-height oak wall. Beyond it, a glass-and-oak dressing room leads to a spa bathroom with a freestanding bath, and the bed faces a balcony over the sea.",
        facts: ["Primary bedroom with sea-view balcony", "Walk-in glass and oak dressing room", "En-suite spa bathroom"],
        hotspots: [
          { id: "wall", x: 55, y: 27, material: "oak", name: "Oak-panelled bed wall", text: "Floor-to-ceiling oak veneer anchors the bed and hides the dressing room and bathroom behind it." },
          { id: "dress", x: 84, y: 42, material: "glass", name: "Glass dressing room", text: "Smoked-glass wardrobe fronts with integrated warm lighting, framed in the same oak as the bed wall." },
          { id: "bath", x: 91, y: 60, material: "travertine", name: "Spa bathroom", text: "A freestanding stone-white bath set against travertine-toned walls." },
          { id: "balcony", x: 22, y: 46, material: "glass", name: "Sea-view balcony", text: "A full-width slider opens onto a glass-balustraded balcony looking across the coast." },
        ],
      },
      {
        id: "roof", label: "Roof", level: "roof", zones: ["terrace", "pergola"],
        image: IMG("villa-elaia", "05-roof.webp"),
        alt: "Roof terrace lounge under an oak pergola with cream sofas, glass balustrade and the coastline at sunset",
        title: "Panoramic sunset deck",
        body: "The flat roof becomes a third living level. An oak pergola shades a lounge of low sofas, framed by potted olives and a frameless glass balustrade that opens the whole coastline to the sunset.",
        facts: ["Pergola-shaded roof lounge", "Frameless glass balustrade", "Uninterrupted coastal panorama"],
        hotspots: [
          { id: "pergola", x: 32, y: 15, material: "oak", name: "Oak pergola", text: "Slatted oak louvres cast moving shadow lines across the lounge through the day." },
          { id: "slats", x: 40, y: 47, material: "oak", name: "Oak slat screen", text: "The roof stair core is wrapped in the same vertical oak as the façades below." },
          { id: "balustrade", x: 72, y: 66, material: "glass", name: "Frameless glass balustrade", text: "Clear glass keeps the edge safe without interrupting the view to the sea." },
          { id: "deck", x: 24, y: 88, material: "travertine", name: "Travertine deck", text: "The terrace is paved in the same travertine as the ground floor, tying the levels together." },
        ],
      },
    ],
    deliverables: ["Scroll walkthrough microsite", "Zone navigation & progress rail", "Material callouts", "Project enquiry form", "Mobile-first, responsive imagery", "Static hosting on GitHub Pages"],
    stack: ["React 18", "Tailwind CSS", "Scroll-driven parallax", "Responsive WebP imagery", "GitHub Pages"],
  },

  {
    id: "kato-business-hub",
    title: "Kato Business Hub",
    location: "Paphos, Cyprus",
    status: "Live showcase",
    liveUrl: "https://abdulla-abuhani.github.io/Kato-Business-Hub/",
    showcase: { label: "Investment & leasing brief", note: "Floor-by-floor commercial showcase with sale, lease, yield and finish scenarios." },
    categories: ["Commercial", "Investment", "Sale or lease"],
    client: { name: "", role: "" },
    presenter: "Presentation by Deviro",
    tagline: "Five floors of business, facing the sea.",
    summary:
      "An interactive investment and leasing showcase for a seafront commercial building in Paphos. Buyers, tenants and agents explore a flagship showroom, a full-floor executive office and a duplex headquarters with a rooftop pavilion, then compare sale and corporate-lease scenarios, core-and-shell against turnkey fit-out, and indicative gross yields.",
    features: [
      "Floor explorer with furnished cutaways",
      "Sale / investor yield vs corporate lease",
      "Core & shell vs turnkey fitted",
      "Commercial metrics for every suite",
      "Day and evening views",
      "Shareable link to each space",
      "Private tour enquiry",
    ],
    figuresNote: "Indicative visuals and guide figures from the live showcase. Yields are gross, ex-VAT on the base price; fit-out is quoted separately.",
    cover: IMG("kato-business-hub", "exterior.webp"),
    coverPosition: "50% 35%",
    images: { hero: IMG("kato-business-hub", "exterior.webp") },
    specs: [
      { label: "Suites", value: "3", unit: "for sale or lease" },
      { label: "Internal", value: "260–440", unit: "m² per suite" },
      { label: "Gross yield", value: "5.9–7.1", unit: "% est." },
    ],
    materials: [],
    levels: [],
    views: [
      {
        id: "overview", label: "Overview",
        image: IMG("kato-business-hub", "exterior.webp"), position: "50% 40%",
        alt: "Kato Business Hub at dusk: a concrete, walnut and glass building with planted terraces beside the sea",
        title: "Facing the sea",
        body: "A five-floor commercial building on the Paphos seafront, presented as an investment and leasing brief rather than a brochure.",
        facts: ["Showroom, full-floor office and duplex HQ", "For sale or corporate lease", "Indicative visuals and guide figures"],
      },
      {
        id: "showroom", label: "Ground",
        image: IMG("kato-business-hub", "showroom-atrium.webp"),
        alt: "Double-height showroom and atrium with timber ceiling, reception desk and glazed frontage",
        title: "Flagship Showroom & Atrium",
        body: "Ground floor: 260 m² internal, with 45 m² of covered frontage and 4 covered bays.",
        facts: ["Est. ~€1,050,000 + VAT", "Core & shell ~€5,200/mo (~5.9% gross)", "Turnkey fitted ~€6,240/mo (~7.1% gross)"],
      },
      {
        id: "office", label: "Level 02",
        image: IMG("kato-business-hub", "executive-office.webp"),
        alt: "Open-plan executive office with sea views, timber ceiling and glass meeting rooms",
        title: "Full-Floor Executive Office",
        body: "Level 02: 285 m² internal, with a 55 m² wraparound veranda and 6 covered bays.",
        facts: ["Est. ~€1,150,000 + VAT", "Core & shell ~€5,700/mo (~5.9% gross)", "Turnkey fitted ~€6,840/mo (~7.1% gross)"],
      },
      {
        id: "hq", label: "Levels 03–04",
        image: IMG("kato-business-hub", "boardroom.webp"),
        alt: "Boardroom with a long timber table, leather chairs and full-height glazing to the sea",
        title: "Duplex HQ",
        body: "Levels 03–04: 440 m² internal, with 140 m² of terraces and rooftop, and 10 covered bays.",
        facts: ["Est. ~€1,950,000 + VAT", "Core & shell ~€9,680/mo (~6.0% gross)", "Turnkey fitted ~€11,440/mo (~7.0% gross)"],
      },
      {
        id: "rooftop", label: "Rooftop",
        image: IMG("kato-business-hub", "rooftop-pavilion.webp"),
        alt: "Rooftop pavilion under a timber pergola with lounge seating and the sea at sunset",
        title: "Rooftop Pavilion",
        body: "The duplex headquarters opens onto a rooftop pavilion and terraces facing the Mediterranean.",
        facts: ["Part of the Levels 03–04 suite", "Shown by day and evening in the live showcase"],
      },
      {
        id: "floors", label: "Floor explorer",
        image: IMG("kato-business-hub", "floor-explorer.webp"), fit: "contain", background: "#05070C",
        alt: "Isometric cutaway of a furnished office floor with terraces",
        title: "Floor Explorer",
        body: "In the live showcase, each floor opens as a furnished cutaway with its metrics, finishes and sale or lease figures.",
        facts: ["Core & shell vs turnkey fitted", "Sale / investor yield vs corporate lease", "A shareable link to each space"],
      },
    ],
    deliverables: ["Investment & leasing microsite", "Floor explorer", "Sale / lease and finish scenarios", "Commercial metrics", "Private tour enquiry", "Static hosting on GitHub Pages"],
    stack: ["Vanilla JavaScript", "Single-file build", "Embedded WebP imagery", "Content Security Policy", "GitHub Pages"],
  },

  {
    id: "kato-studio-loft",
    title: "Kato Studio & Loft",
    location: "Paphos, Cyprus",
    status: "Live showcase",
    liveUrl: "https://abdulla-abuhani.github.io/Kato-Studio-Loft/",
    showcase: { label: "Residences explorer", note: "Level-by-level residences with day and evening views, finishes and interactive details." },
    categories: ["Residential", "Studios & lofts", "Investment"],
    client: { name: "ABH Group", role: "Presented by Deviro" },
    tagline: "Limestone and oak residences, 450 m from the Mediterranean.",
    summary:
      "A residences showcase for Kato Studio & Loft in Paphos: a studio, a one-bedroom loft with study and a two-bedroom sky loft, each explored level by level. Visitors switch between day and evening light, open dollhouse cutaways and the interactive floorplan, compare turnkey furnished and unfurnished finishes, and request a brochure or private viewing.",
    features: [
      "Day / evening views",
      "Dollhouse level cutaways",
      "Interactive floorplan & room breakdown",
      "Turnkey furnished vs unfurnished",
      "Investor yield estimates",
      "Drag-to-look-around views",
      "Brochure & private viewing requests",
    ],
    figuresNote: "Indicative layout and finishes; areas are approximate. Yields and rents in the live showcase are gross estimates before VAT, not guarantees.",
    cover: IMG("kato-studio-loft", "exterior.webp"),
    coverPosition: "50% 30%",
    images: { hero: IMG("kato-studio-loft", "exterior.webp") },
    specs: [
      { label: "Homes", value: "3", unit: "types" },
      { label: "Sizes", value: "42–104", unit: "m² total" },
      { label: "Sea", value: "450", unit: "m away" },
    ],
    materials: [],
    levels: [],
    views: [
      {
        id: "overview", label: "Overview",
        image: IMG("kato-studio-loft", "exterior.webp"), position: "50% 35%",
        alt: "Kato Studio and Loft: a limestone and oak residential building with planted balconies",
        title: "Limestone and oak, by the sea",
        body: "Residences in Paphos, 450 m from the Mediterranean, presented level by level with day and evening views.",
        facts: ["Studio, 1-bed loft and sky loft", "Turnkey furnished or unfurnished", "Indicative layout and finishes"],
      },
      {
        id: "studio", label: "Level 04",
        image: IMG("kato-studio-loft", "studio.webp"),
        alt: "Open-plan studio with oak kitchen, sofa, bed and a veranda facing the sea",
        title: "Open-Plan Studio & Veranda",
        body: "Level 04 · Studio. A compact open-plan studio, 42 m² in total, facing south.",
        facts: ["42 m² in total", "South-facing", "Veranda"],
      },
      {
        id: "loft", label: "Level 06",
        image: IMG("kato-studio-loft", "loft-living.webp"),
        alt: "Loft living room with oak kitchen, sofa and terrace overlooking the sea",
        title: "Living & Terrace",
        body: "Level 06 · 1-Bed Loft. A one-bedroom loft with study, 68 m² in total, facing south-west.",
        facts: ["68 m² in total", "South-west-facing", "Bedroom with study"],
      },
      {
        id: "loft-suite", label: "Loft suite",
        image: IMG("kato-studio-loft", "loft-suite.webp"),
        alt: "Bedroom with oak slat wall, desk and doors to a balcony",
        title: "Master Suite & Study",
        body: "The loft's bedroom pairs a slatted oak wall with a quiet study corner by the window.",
        facts: ["Part of the Level 06 loft", "Indicative view"],
      },
      {
        id: "sky-loft", label: "Level 08",
        image: IMG("kato-studio-loft", "sky-loft.webp"),
        alt: "Sky loft living and dining room opening onto a wraparound terrace",
        title: "Sky Loft Living & Wraparound Terrace",
        body: "Level 08 · Sky Loft. A two-bedroom penthouse with a wraparound terrace, 104 m² in total, facing south-west.",
        facts: ["104 m² in total", "Two bedrooms", "Wraparound terrace"],
      },
      {
        id: "cutaway", label: "Cutaway",
        image: IMG("kato-studio-loft", "cutaway-day.webp"),
        nightImage: IMG("kato-studio-loft", "cutaway-evening.webp"),
        fit: "contain", background: "#EFEAE2", nightBackground: "#22324E",
        alt: "Dollhouse cutaway of the Level 04 studio",
        title: "Dollhouse cutaway",
        body: "Each level opens as a furnished cutaway. Switch between day and evening light, as in the live showcase.",
        facts: ["Day and evening light", "Level 04 studio shown", "Indicative layout"],
      },
    ],
    deliverables: ["Residences microsite", "Dollhouse cutaways", "Day / evening lighting states", "Finish and price options", "Brochure & viewing requests", "Static hosting on GitHub Pages"],
    stack: ["Vanilla JavaScript", "Single-file build", "Hash-locked CSP", "Embedded WebP imagery", "GitHub Pages"],
  },
  // ── Template for the next showcase ────────────────────────────────────────
  // { id, title, location, liveUrl, categories, client: { name, role }, tagline,
  //   summary, features: [], cover, specs: [], views: [{ id, label, image, title, body, facts }] }
  // Add `levels` (plan zones) to also get the interactive massing model.
];

/** "Coming soon" placeholder cards in the hub (0 keeps the grid to live work). */
const UPCOMING_SLOTS = 0;

/* ----------------------------------------------------------------------------
 * 3. CAPABILITIES CONFIG
 * ------------------------------------------------------------------------- */
const CAPABILITIES = [
  {
    id: "showcase",
    index: "01",
    title: "Interactive property showcases",
    short: "Explorable plans, unit and level selectors, material inspection.",
    detail:
      "Turn a development into something buyers can explore: level-by-level plans, highlighted zones, material close-ups and guided routes through the space.",
    deliverables: ["Plan & level explorer", "Unit / zone highlighting", "Material inspection", "Guided walkthrough flows"],
    stack: ["React", "GSAP", "SVG", "Tailwind CSS"],
  },
  {
    id: "visualization",
    index: "02",
    title: "3D & architectural visualization",
    short: "Real-time model viewers and render-led storytelling.",
    detail:
      "Bring architectural models and renders into the browser with camera-style framing, real-time viewers and scroll-driven sequences that stay smooth on mobile.",
    deliverables: ["Web 3D model viewer", "Camera-path sequences", "Render galleries", "Day / dusk presentation states"],
    stack: ["Three.js", "WebGL", "GSAP", "React"],
  },
  {
    id: "web",
    index: "03",
    title: "Launch & sales websites",
    short: "Fast, refined project and developer sites built to convert.",
    detail:
      "Project microsites and developer websites with editorial design, fast load times, clean SEO foundations and inquiry flows that go straight to your sales team.",
    deliverables: ["Project microsite", "Developer / group website", "Inquiry & lead flows", "Multilingual-ready structure"],
    stack: ["Next.js", "React", "Tailwind CSS", "JSON content"],
  },
  {
    id: "software",
    index: "04",
    title: "Web apps & custom software",
    short: "Tools behind the showcase: availability, content, inquiries.",
    detail:
      "Custom web applications for property teams: availability tables, content tools for updating listings, and small internal tools that remove manual work.",
    deliverables: ["Availability & pricing tables", "Content management flows", "Internal dashboards", "Integrations & automation"],
    stack: ["React", "Next.js", "Python", "Git / GitHub"],
  },
];

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "work", label: "Showcases" },
  { id: "capabilities", label: "Capabilities" },
  { id: "studio", label: "Studio" },
  { id: "contact", label: "Contact" },
];

/* ----------------------------------------------------------------------------
 * 4. DESIGN TOKENS & GLOBAL STYLES
 *    Palette (aligned with ABH Group): travertine stone #F7F5F0 and white
 *    surfaces, architectural navy #13203B anchor sections, brushed bronze
 *    #9E7B4F for CTAs, active states and hairlines. Small bronze text uses the
 *    darker ink #7C5F3A (and #C9A574 on navy) to keep WCAG AA contrast.
 * ------------------------------------------------------------------------- */
const C = {
  stone: "#F7F5F0",
  white: "#FFFFFF",
  alabaster: "#F7F5F0",
  navy: "#13203B",
  navyDeep: "#0B1426",
  bronze: "#9E7B4F",
  bronzeInk: "#7C5F3A",
  bronzeLight: "#C9A574",
  seaglass: "#8FB3AC",
  olive: "#6F7A55",
  muted: "#55606E",
};

const GLOBAL_CSS = `
/* Fonts: "Deviro Display" (Cardo) + "Deviro Sans" (DM Sans) are embedded in the
   exported HTML. Without them, clean system fonts take over. */
:root { --dv-progress: 0; }
.dv-root { font-family: "Deviro Sans", "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
.dv-display { font-family: "Deviro Display", "Cardo", "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif; font-weight: 400; letter-spacing: -0.012em; }
.dv-card { box-shadow: 0 1px 1px rgba(19,32,59,.04), 0 6px 14px -8px rgba(19,32,59,.10), 0 28px 56px -32px rgba(19,32,59,.22); transition: box-shadow .5s cubic-bezier(0.22,1,0.36,1), transform .5s cubic-bezier(0.22,1,0.36,1); }
.dv-card:hover { box-shadow: 0 1px 1px rgba(19,32,59,.05), 0 10px 20px -10px rgba(19,32,59,.14), 0 40px 70px -34px rgba(19,32,59,.30); }
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }

/* Reveal on scroll */
/* Content is visible by default; it is only pre-hidden for the reveal when
   IntersectionObserver exists (html.dv-io), and each element also has a timed fallback. */
.dv-reveal { transition: opacity .9s cubic-bezier(.2,.7,.1,1), transform 1.1s cubic-bezier(.2,.7,.1,1); }
html.dv-io .dv-reveal:not(.is-in) { opacity: 0; transform: translate3d(0, 28px, 0); }

/* iOS / notch safe areas (viewport-fit=cover) and mobile text sizing */
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
.dv-root { -webkit-tap-highlight-color: rgba(158,123,79,.18); }
.dv-fullheight { min-height: 100vh; min-height: 100dvh; } /* 100dvh with 100vh fallback */
.dv-header { padding-top: env(safe-area-inset-top); padding-left: env(safe-area-inset-left); padding-right: env(safe-area-inset-right); }
.dv-hero { padding-top: calc(76px + env(safe-area-inset-top)); }
.dv-footer { padding-bottom: env(safe-area-inset-bottom); padding-left: env(safe-area-inset-left); padding-right: env(safe-area-inset-right); }

/* Camera-style framing: --cam goes 0 → 1 as the frame travels through the viewport */
.dv-camera { --cam: .5; clip-path: inset(max(0%, calc((0.5 - var(--cam)) * 14%)) round 28px); }
.dv-camera[data-camera="hero"] { clip-path: inset(0 round 28px); }
.dv-camera .dv-camera-lens { transform: scale(calc(1.14 - var(--cam) * 0.14)); transform-origin: 50% 60%; will-change: transform; }

[data-parallax] { will-change: transform; }

/* Building experience */
.dv-cover { position: absolute; left: 50%; top: 50%; width: 100%; height: 100%; transform: translate(-50%, -50%); }
@supports (width: 1cqw) { .dv-cover { width: max(100cqw, 177.78cqh); height: max(100cqh, 56.25cqw); } }
.dv-hotspot::after { content: ""; position: absolute; inset: -6px; border-radius: 999px; border: 1px solid rgba(250,248,244,.85); animation: dv-ping 2.6s cubic-bezier(0.22,1,0.36,1) infinite; animation-delay: inherit; pointer-events: none; }
@keyframes dv-ping { 0% { transform: scale(.7); opacity: 1; } 100% { transform: scale(1.8); opacity: 0; } }
.dv-swap { animation: dv-swap .8s cubic-bezier(0.22,1,0.36,1) both; }
@keyframes dv-swap { from { opacity: 0; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: none; } }
.dv-callout { animation: dv-fade .7s .35s cubic-bezier(0.22,1,0.36,1) both; }
@keyframes dv-fade { from { opacity: 0; } to { opacity: 1; } }
.dv-zone-pulse { animation: dv-zone 2.4s ease-in-out infinite; }
@keyframes dv-zone { 0%,100% { fill-opacity: .26; } 50% { fill-opacity: .44; } }

.dv-progress { transform-origin: 0 50%; transform: scaleX(var(--dv-progress)); }

/* Material textures */
.dv-tex-stone { background-image:
  repeating-linear-gradient(178deg, rgba(120,95,60,.10) 0 2px, transparent 2px 13px),
  repeating-linear-gradient(181deg, rgba(255,255,255,.35) 0 1px, transparent 1px 29px),
  radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.45), transparent 60%); }
.dv-tex-wood { background-image:
  repeating-linear-gradient(92deg, rgba(70,45,20,.16) 0 1px, transparent 1px 7px),
  repeating-linear-gradient(88deg, rgba(255,240,215,.14) 0 3px, transparent 3px 19px),
  linear-gradient(180deg, rgba(255,255,255,.12), rgba(0,0,0,.08)); }
.dv-tex-glass { background-image:
  linear-gradient(125deg, rgba(255,255,255,.75) 0%, rgba(255,255,255,0) 38%),
  linear-gradient(125deg, transparent 55%, rgba(255,255,255,.35) 62%, transparent 70%),
  linear-gradient(180deg, rgba(19,32,59,0), rgba(19,32,59,.12)); }

.dv-grain::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .06;
  background-image: radial-gradient(rgba(19,32,59,.9) .5px, transparent .6px); background-size: 3px 3px; }

@media (prefers-reduced-motion: reduce) {
  .dv-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  .dv-camera { clip-path: inset(0 round 28px) !important; }
  .dv-camera .dv-camera-lens { transform: none !important; }
  [data-parallax] { transform: none !important; }
  .dv-hotspot::after, .dv-swap, .dv-callout, .dv-zone-pulse { animation: none !important; }
  *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
}
`;

function GlobalStyles() {
  return <style>{GLOBAL_CSS}</style>;
}

/* ----------------------------------------------------------------------------
 * 5. UTILITIES & HOOKS
 * ------------------------------------------------------------------------- */
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const cx = (...parts) => parts.filter(Boolean).join(" ");
const safeId = (id) => String(id).replace(/[^a-zA-Z0-9_-]/g, "");

/* ---------- Defensive browser helpers --------------------------------------
 * iOS Safari, file:// pages, in-app browsers and sandboxed previews can block
 * or throw on APIs that desktop browsers allow. Every browser API the site
 * uses goes through these, so a refusal degrades a feature instead of
 * crashing the page.
 */
const HAS_WINDOW = typeof window !== "undefined" && typeof document !== "undefined";
function safely(fn, fallback) {
  try {
    return fn();
  } catch (_) {
    return fallback;
  }
}
const raf = (cb) =>
  safely(() => (typeof window.requestAnimationFrame === "function" ? window.requestAnimationFrame(cb) : window.setTimeout(cb, 16)), 0);
const caf = (id) =>
  safely(() => (typeof window.cancelAnimationFrame === "function" ? window.cancelAnimationFrame(id) : window.clearTimeout(id)));
const canObserve = () => HAS_WINDOW && typeof window.IntersectionObserver === "function";
const makeObserver = (cb, opts) => (canObserve() ? safely(() => new window.IntersectionObserver(cb, opts), null) : null);
const mediaQuery = (q) => safely(() => (HAS_WINDOW && typeof window.matchMedia === "function" ? window.matchMedia(q) : null), null);
const focusEl = (el, opts) => {
  if (!el) return;
  try {
    el.focus(opts);
  } catch (_) {
    safely(() => el.focus());
  }
};
const setUrlHash = (id) =>
  safely(() => {
    if (window.location.hash !== `#${id}` && window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState(null, "", `#${id}`);
    }
  });
/** Set once any IntersectionObserver callback fires; reveals fall back to visible if it never does. */
let observerAlive = false;

function usePrefersReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => {
    const mq = mediaQuery(query);
    return !!(mq && mq.matches);
  });
  useEffect(() => {
    const mq = mediaQuery(query);
    if (!mq) return undefined;
    const onChange = () => setReduced(!!mq.matches);
    safely(() => (mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange)));
    return () => safely(() => (mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange)));
  }, []);
  return reduced;
}

/**
 * Single rAF-throttled scroll loop driving:
 *  - --dv-progress on <html> (progress bar)
 *  - [data-parallax="speed"] translate3d on elements (measured from parent)
 *  - [data-camera] --cam variable for camera-style framing
 *  - header "scrolled" state via callback
 */
function useScrollEngine(reduced, onScrolled) {
  const cbRef = useRef(onScrolled);
  cbRef.current = onScrolled;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const root = document.documentElement;
    let frame = 0;

    const reset = () => {
      document.querySelectorAll("[data-parallax]").forEach((el) => (el.style.transform = ""));
      document.querySelectorAll("[data-camera]").forEach((el) => el.style.setProperty("--cam", "1"));
    };

    const update = () => {
      frame = 0;
      safely(measure);
    };

    const measure = () => {
      const vh = window.innerHeight || 1;
      const y = window.scrollY || window.pageYOffset || 0;
      const max = Math.max(1, root.scrollHeight - vh);
      root.style.setProperty("--dv-progress", (clamp(y / max, 0, 1)).toFixed(4));
      if (cbRef.current) cbRef.current(y);
      if (reduced) return;

      document.querySelectorAll("[data-parallax]").forEach((el) => {
        const host = el.parentElement || el;
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });

      document.querySelectorAll("[data-camera]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        // "hero" frames start fully open and push in as you scroll away;
        // other frames open up as they travel through the viewport.
        const p =
          el.getAttribute("data-camera") === "hero"
            ? 1 - clamp(-r.top / Math.max(1, r.height), 0, 1) * 0.7
            : clamp((vh - r.top) / (vh + r.height), 0, 1);
        el.style.setProperty("--cam", p.toFixed(4));
      });
    };

    const schedule = () => {
      if (!frame) frame = raf(update);
    };

    if (reduced) safely(reset);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) caf(frame);
    };
  }, [reduced]);
}

/** Tracks which top-level section is in view, for nav highlighting. */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = HAS_WINDOW ? ids.map((id) => document.getElementById(id)).filter(Boolean) : [];
    const io = makeObserver(
      (entries) => {
        observerAlive = true;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    if (!io) return undefined;
    els.forEach((el) => safely(() => io.observe(el)));
    return () => safely(() => io.disconnect());
  }, [ids]);
  return active;
}

/** Arrow-key / Home / End handler for ARIA tablists and radio groups. */
function rovingKey(e, ids, current, select, idFor) {
  const i = ids.indexOf(current);
  let next = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % ids.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = ids.length - 1;
  if (next === null) return;
  e.preventDefault();
  select(ids[next]);
  focusEl(document.getElementById(idFor(ids[next])));
}

/** Clipboard helper with a legacy fallback; never persists anything. */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (_) {
    return false;
  }
}

/* ----------------------------------------------------------------------------
 * 5b. ERROR BOUNDARIES
 *  Any render error shows a readable message + stack instead of a blank page.
 *  `inline` boundaries contain a failure to one section (e.g. the 3D model).
 *  Styles are inline so the message renders even if the stylesheet failed.
 * ------------------------------------------------------------------------- */
const errorText = (error) => (error && (error.stack || error.message)) || String(error);

class DeviroErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, componentStack: "" };
    this.reset = () => this.setState({ error: null, componentStack: "" });
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    this.setState({ componentStack: (info && info.componentStack) || "" });
    safely(() => console.error("[Deviro]", error, info && info.componentStack));
  }
  render() {
    const { error, componentStack } = this.state;
    if (!error) return this.props.children;
    const message = (error && error.message) || String(error);
    const details = `${errorText(error)}${componentStack ? `\n\nComponent stack:${componentStack}` : ""}`;
    const ua = HAS_WINDOW ? safely(() => navigator.userAgent, "") : "";

    if (this.props.inline) {
      return (
        <div role="alert" style={{ marginTop: 20, borderRadius: 24, background: "#13203B", color: "#F7F5F0", padding: "28px 24px", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif" }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: ".2em", textTransform: "uppercase", color: "#C9A574", fontWeight: 600 }}>
            {this.props.label || "This section"} could not load
          </p>
          <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: 1.5 }}>{message}</p>
          <details style={{ marginTop: 14 }}>
            <summary style={{ cursor: "pointer", fontSize: 13, color: "#C3CBD8" }}>Technical details</summary>
            <pre style={{ marginTop: 10, maxHeight: 260, overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 11, lineHeight: 1.5, background: "rgba(255,255,255,.06)", padding: 12, borderRadius: 12 }}>
              {details}
              {ua ? `\n\n${ua}` : ""}
            </pre>
          </details>
          <button type="button" onClick={this.reset} style={{ marginTop: 16, border: 0, borderRadius: 999, padding: "10px 18px", background: "#86663F", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      );
    }

    return (
      <div role="alert" style={{ minHeight: HAS_WINDOW && safely(() => window.CSS.supports("height", "100dvh"), false) ? "100dvh" : "100vh", boxSizing: "border-box", background: "#13203B", color: "#F7F5F0", padding: "max(32px, env(safe-area-inset-top)) 22px 32px", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <p style={{ margin: 0, fontSize: 12, letterSpacing: ".28em", fontWeight: 700 }}>DEVIRO</p>
          <p style={{ margin: "4px 0 0", fontSize: 10, letterSpacing: ".2em", textTransform: "uppercase", color: "#C9A574" }}>An ABH Group Company</p>
          <h1 style={{ margin: "36px 0 0", fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 30, lineHeight: 1.2 }}>The site hit an error while loading.</h1>
          <p style={{ margin: "14px 0 0", fontSize: 16, lineHeight: 1.6, color: "#C3CBD8" }}>
            Please reload the page. If it keeps happening, send this screen to <a href={`mailto:${STUDIO.email}`} style={{ color: "#D2B07C" }}>{STUDIO.email}</a>.
          </p>
          <p style={{ margin: "22px 0 0", fontSize: 15, fontWeight: 600 }}>{message}</p>
          <pre style={{ marginTop: 12, maxHeight: "45vh", overflow: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 11, lineHeight: 1.5, background: "rgba(255,255,255,.06)", padding: 14, borderRadius: 14 }}>
            {details}
            {ua ? `\n\n${ua}` : ""}
          </pre>
          <button type="button" onClick={() => safely(() => window.location.reload())} style={{ marginTop: 18, border: 0, borderRadius: 999, padding: "12px 22px", background: "#86663F", color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>
            Reload
          </button>
        </div>
      </div>
    );
  }
}

/* ----------------------------------------------------------------------------
 * 6. PRIMITIVES
 * ------------------------------------------------------------------------- */
function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = makeObserver(
      (entries) => {
        observerAlive = true;
        const entry = entries && entries[0];
        if (entry && entry.isIntersecting) {
          setShown(true);
          safely(() => io.disconnect());
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );
    if (!io) {
      setShown(true);
      return undefined;
    }
    safely(() => io.observe(el));
    // If the observer never reports (seen in some iOS previews), show content anyway.
    const fallback = window.setTimeout(() => {
      if (!observerAlive) setShown(true);
    }, 2200);
    return () => {
      window.clearTimeout(fallback);
      safely(() => io.disconnect());
    };
  }, []);
  return (
    <Tag ref={ref} className={cx("dv-reveal", shown && "is-in", className)} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Image with a graceful illustrated fallback. The fallback is shown while the
 * image loads and permanently if the file is missing, so layouts never break.
 */
function SafeImage({ src, alt, className = "", imgClassName = "", imgStyle, fallback, priority = false }) {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  const prevSrc = useRef(src);
  // Reset only when the source actually changes (never on mount), and pick up
  // images that finished loading before React attached its handlers (cache, data URLs).
  useEffect(() => {
    if (prevSrc.current !== src) {
      prevSrc.current = src;
      setFailed(!src);
      setLoaded(false);
    }
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) setLoaded(true);
      else if (src) setFailed(true);
    }
  }, [src]);
  const showImage = !failed && loaded;
  return (
    <div className={cx("relative overflow-hidden", className)}>
      <div
        className={cx("dv-safe-fallback absolute inset-0 transition-opacity duration-700", showImage ? "opacity-0" : "opacity-100")}
        role={failed ? "img" : undefined}
        aria-label={failed ? alt : undefined}
        aria-hidden={failed ? undefined : true}
      >
        {fallback}
      </div>
      {!failed && (
        <img
          ref={imgRef}
          style={imgStyle}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cx(
            "dv-safe-img absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName
          )}
        />
      )}
    </div>
  );
}

/** Illustrated Mediterranean villa, used as an image fallback. */
function VillaArt({ mood = "day", focus = "facade" }) {
  const uid = safeId(useId());
  const sky =
    mood === "dusk"
      ? ["#E9D7BE", "#C9A983", "#8D7A6A"]
      : ["#F3EBDD", "#E8DCC7", "#D9CDB7"];
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset=".6" stopColor={sky[1]} />
          <stop offset="1" stopColor={sky[2]} />
        </linearGradient>
        <linearGradient id={`sea-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E7F8E" />
          <stop offset="1" stopColor="#1C3248" />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D9E6E4" />
          <stop offset=".5" stopColor="#7F9DA3" />
          <stop offset="1" stopColor="#2A4255" />
        </linearGradient>
        <linearGradient id={`stone-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2EADB" />
          <stop offset="1" stopColor="#D9CBB2" />
        </linearGradient>
        <linearGradient id={`pool-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9CC3C0" />
          <stop offset="1" stopColor="#5C8F96" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#sky-${uid})`} />
      <circle cx="640" cy="150" r={mood === "dusk" ? 46 : 38} fill={mood === "dusk" ? "#F2C98F" : "#FBF3E4"} opacity=".9" />
      <rect y="318" width="800" height="70" fill={`url(#sea-${uid})`} />
      <path d="M0 330 Q200 322 400 328 T800 326" stroke="#FFFFFF" strokeOpacity=".25" fill="none" />
      {/* ground / terrace */}
      <rect y="388" width="800" height="212" fill={`url(#stone-${uid})`} />
      <g stroke="#BFAF94" strokeOpacity=".5">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={i * 100} y1="600" x2={400 + (i - 4) * 40} y2="388" />
        ))}
        <line x1="0" y1="470" x2="800" y2="470" />
        <line x1="0" y1="540" x2="800" y2="540" />
      </g>
      {/* pool */}
      <path d="M430 520 L800 520 L800 600 L380 600 Z" fill={`url(#pool-${uid})`} opacity=".95" />
      {/* villa: ground block */}
      <rect x="120" y="292" width="420" height="120" fill="#EFE6D6" />
      <rect x="150" y="306" width="250" height="100" fill={`url(#glass-${uid})`} />
      {[200, 250, 300, 350].map((x) => (
        <line key={x} x1={x} y1="306" x2={x} y2="406" stroke="#1C2B3A" strokeOpacity=".35" />
      ))}
      <rect x="420" y="306" width="96" height="106" fill="#B38D61" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={424 + i * 8} y1="306" x2={424 + i * 8} y2="412" stroke="#7E5E3A" strokeOpacity=".45" />
      ))}
      {/* first floor cantilever */}
      <rect x="90" y="210" width="470" height="16" fill="#13203B" />
      <rect x="170" y="226" width="360" height="66" fill="#F6F0E4" />
      <rect x="200" y="234" width="210" height="52" fill={`url(#glass-${uid})`} />
      <rect x="90" y="286" width="470" height="8" fill="#DCCFB8" />
      {/* roof terrace pergola */}
      <rect x="250" y="168" width="220" height="6" fill="#13203B" />
      {[258, 300, 342, 384, 426, 462].map((x) => (
        <rect key={x} x={x} y="174" width="4" height="36" fill="#13203B" />
      ))}
      <rect x="100" y="196" width="450" height="3" fill="#9E7B4F" />
      {/* olive tree */}
      <g transform="translate(640 300)">
        <path d="M0 120 C -6 80 6 60 -4 20" stroke="#5B4A36" strokeWidth="7" fill="none" strokeLinecap="round" />
        <g fill="#6F7A55" opacity=".95">
          <ellipse cx="-30" cy="0" rx="46" ry="26" />
          <ellipse cx="20" cy="-14" rx="52" ry="28" />
          <ellipse cx="-4" cy="-38" rx="40" ry="22" />
          <ellipse cx="34" cy="16" rx="30" ry="18" />
        </g>
        <g fill="#8FA07A" opacity=".55">
          <ellipse cx="6" cy="-26" rx="22" ry="10" />
          <ellipse cx="-34" cy="-4" rx="18" ry="8" />
        </g>
      </g>
      {/* shadow */}
      <path d="M120 412 L540 412 L600 440 L170 440 Z" fill="#13203B" opacity=".08" />
      {focus === "interior" && <rect width="800" height="600" fill="#13203B" opacity=".12" />}
    </svg>
  );
}

/**
 * Deviro monogram: an architectural "D" read as a chamfered concrete plane
 * with depth, a glass core and a bronze cantilevered roof slab.
 */
function DeviroMark({ className = "h-10 w-10", onDark = false, title }) {
  const uid = safeId(useId());
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`${uid}n`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={onDark ? "#4A628E" : "#24375E"} />
          <stop offset="1" stopColor={onDark ? "#2A3E66" : "#13203B"} />
        </linearGradient>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E2ECEE" />
          <stop offset=".55" stopColor="#A2BCC3" />
          <stop offset="1" stopColor="#6F8F99" />
        </linearGradient>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8A6A42" />
          <stop offset=".55" stopColor="#9E7B4F" />
          <stop offset="1" stopColor="#B8955F" />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" d="M12.5 13H29.5L38 21.5V34.5L29.5 43H12.5ZM19 19.5H26.5L31.5 24.5V31.5L26.5 36.5H19Z" fill={onDark ? "#050A14" : "#0A1222"} />
      <path d="M19 19.5H26.5L31.5 24.5V31.5L26.5 36.5H19Z" fill={`url(#${uid}g)`} />
      <path fillRule="evenodd" d="M10 15.5H27L35.5 24V37L27 45.5H10ZM16.5 22H24L29 27V34L24 39H16.5Z" fill={`url(#${uid}n)`} stroke={onDark ? "rgba(255,255,255,.22)" : "none"} strokeWidth=".5" />
      <path d="M16.5 22H24L29 27H16.5Z" fill="#FFFFFF" opacity=".12" />
      <polygon points="6,13.5 27.5,13.5 30.5,10.5 9,10.5" fill="#D2B07C" />
      <polygon points="6,13.5 27.5,13.5 27.5,15.5 6,15.5" fill={`url(#${uid}b)`} />
      <polygon points="27.5,13.5 30.5,10.5 30.5,12.5 27.5,15.5" fill="#6E5333" />
    </svg>
  );
}

function DeviroLogo({ onDark = false, large = false }) {
  return (
    <span className="flex items-center gap-3">
      <DeviroMark className={large ? "h-12 w-12" : "h-10 w-10"} onDark={onDark} />
      <span className="flex flex-col leading-none">
        <span className={cx("font-semibold tracking-[0.34em]", large ? "text-xl" : "text-[1.02rem]", onDark ? "text-white" : "text-[#13203B]")}>DEVIRO</span>
        <span className={cx("mt-1.5 text-[0.56rem] font-semibold uppercase tracking-[0.22em]", onDark ? "text-[#C9A574]" : "text-[#7C5F3A]")}>
          An ABH Group Company
        </span>
      </span>
    </span>
  );
}

function Eyebrow({ children, light = false, className = "" }) {
  return (
    <p className={cx("flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.24em]", light ? "text-[#C9A574]" : "text-[#7C5F3A]", className)}>
      <span aria-hidden="true" className={cx("h-px w-8", light ? "bg-[#C9A574]" : "bg-[#9E7B4F]")} />
      {children}
    </p>
  );
}

const BRONZE_BG = "bg-[linear-gradient(135deg,#94724A_0%,#86663F_50%,#765734_100%)]";

function Button({ href, onClick, children, variant = "primary", className = "", ...rest }) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-[0.01em] transition-[background-color,color,box-shadow,transform,filter,border-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent active:scale-[.98]";
  const styles = {
    primary: `${BRONZE_BG} text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_12px_28px_-12px_rgba(118,87,52,.75)] hover:brightness-110 hover:shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_16px_32px_-12px_rgba(118,87,52,.85)]`,
    navy: "bg-[#13203B] text-white hover:bg-[#1D2E52] shadow-[0_10px_30px_-12px_rgba(19,32,59,.55)]",
    ghost: "border border-[#13203B]/20 text-[#13203B] hover:border-[#9E7B4F] hover:bg-white",
    light: "border border-white/25 text-white hover:border-[#C9A574] hover:bg-white/5",
  };
  const Arrow = (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (href)
    return (
      <a href={href} onClick={onClick} className={cx(base, styles[variant], className)} {...rest}>
        {children}
        {Arrow}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cx(base, styles[variant], className)} {...rest}>
      {children}
      {Arrow}
    </button>
  );
}

/** External link to a live showcase: always a new tab, never leaks the opener or referrer. */
function LiveLink({ project, className = "", variant = "primary", label = "Open live showcase" }) {
  const styles = {
    primary: `${BRONZE_BG} text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_12px_28px_-12px_rgba(118,87,52,.75)] hover:brightness-110`,
    ghost: "border border-[#13203B]/20 bg-white text-[#13203B] hover:border-[#9E7B4F]",
    light: "border border-white/25 text-white hover:border-[#C9A574] hover:bg-white/5",
  };
  if (!project.liveUrl) return null;
  return (
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cx(
        "group inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-[filter,border-color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        styles[variant],
        className
      )}
    >
      {label}
      <span className="sr-only">: {project.title} (opens in a new tab)</span>
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">
        <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

function SectionHeading({ eyebrow, title, intro, light = false, align = "left" }) {
  return (
    <div className={cx("max-w-3xl", align === "center" && "mx-auto text-center")}>
      <Reveal>
        <Eyebrow light={light} className={align === "center" ? "justify-center" : ""}>
          {eyebrow}
        </Eyebrow>
      </Reveal>
      <Reveal delay={80}>
        <h2 className={cx("dv-display mt-5 text-4xl leading-[1.05] sm:text-5xl lg:text-[3.5rem]", light ? "text-white" : "text-[#13203B]")}>{title}</h2>
      </Reveal>
      {intro && (
        <Reveal delay={160}>
          <p className={cx("mt-6 text-base leading-relaxed sm:text-lg", light ? "text-[#C3CBD8]" : "text-[#55606E]")}>{intro}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * 7. HEADER (transparent over the navy hero, stone glass once scrolled)
 * ------------------------------------------------------------------------- */
function Header({ active, scrolled }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const btnRef = useRef(null);
  const onDark = !scrolled && !open;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        focusEl(btnRef.current);
      }
    };
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    const first = menuRef.current && menuRef.current.querySelector("a");
    focusEl(first);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      className={cx(
        "dv-header fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
        onDark ? "bg-transparent" : "bg-[#F7F5F0]/90 shadow-[0_1px_0_rgba(158,123,79,.35),0_8px_24px_-16px_rgba(19,32,59,.25)] backdrop-blur-xl"
      )}
    >
      <div className="dv-progress absolute inset-x-0 bottom-0 h-[2px] bg-[#9E7B4F]" aria-hidden="true" />
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#overview" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]" aria-label="Deviro, an ABH Group company. Back to top">
          <DeviroLogo onDark={onDark} />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const on = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={on ? "true" : undefined}
                    className={cx(
                      "relative rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]",
                      onDark ? (on ? "text-white" : "text-white/70 hover:text-white") : on ? "text-[#13203B]" : "text-[#55606E] hover:text-[#13203B]"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cx("absolute inset-x-4 -bottom-0.5 h-px origin-left bg-[#9E7B4F] transition-transform duration-500", on ? "scale-x-100" : "scale-x-0")}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden lg:block">
          <Button href="#contact" variant="primary" className="!px-5 !py-2.5">
            Start a project
          </Button>
        </div>

        <button
          ref={btnRef}
          type="button"
          className={cx(
            "inline-flex h-11 w-11 items-center justify-center rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] lg:hidden",
            onDark ? "border-white/25 text-white" : "border-[#13203B]/15 text-[#13203B]"
          )}
          aria-expanded={open}
          aria-controls="dv-mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M4 8h16M4 16h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      <div id="dv-mobile-menu" ref={menuRef} hidden={!open} className="border-t border-[#9E7B4F]/30 bg-[#F7F5F0] px-5 pb-8 pt-4 lg:hidden">
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.id ? "true" : undefined}
                  className="dv-display flex items-center justify-between rounded-lg px-2 py-3 text-2xl text-[#13203B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]"
                >
                  {item.label}
                  <span aria-hidden="true" className="text-sm text-[#9E7B4F]">→</span>
                </a>
              </li>
            ))}
          </ul>
          <Button href="#contact" onClick={() => setOpen(false)} className="mt-6 w-full">
            Start a project
          </Button>
        </nav>
      </div>
    </header>
  );
}

/* ----------------------------------------------------------------------------
 * 8. HERO (navy anchor section)
 * ------------------------------------------------------------------------- */
const HERO_STATS = [
  { label: "Live showcases", value: String(PROJECTS.length), unit: "on the web" },
  { label: "Sectors", value: "2", unit: "residential & commercial" },
  { label: "Based in", value: "Paphos", unit: "Cyprus" },
];

function Hero({ project }) {
  const { openProject } = useProjects();
  const open = (e) => {
    e.preventDefault();
    openProject(project.id);
  };
  return (
    <section id="overview" aria-labelledby="hero-title" className="dv-hero relative overflow-hidden bg-[#13203B] pt-[76px] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,.045)_1px,transparent_1px)] [background-size:calc(100%/12)_100%]" />
        <div className="absolute -right-48 -top-40 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgba(201,165,116,.20),transparent_62%)]" data-parallax="0.05" />
        <div className="absolute -bottom-56 -left-40 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(110,140,170,.16),transparent_65%)]" />
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="lg:col-span-6 lg:pt-8">
          <Reveal>
            <Eyebrow light>Interactive architecture · Cyprus</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h1 id="hero-title" className="dv-display mt-6 text-[2.9rem] leading-[1.02] text-white sm:text-6xl lg:text-[4.7rem]">
              Architecture,
              <br />
              <em className="italic text-[#D2B07C]">experienced</em> before
              <br />
              it is built.
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#C3CBD8]">
              Deviro turns drawings and renders into interactive, browser-based showcases for property developers and architects in
              Cyprus, so buyers, tenants and investors can explore a development before construction begins.
            </p>
          </Reveal>
          <Reveal delay={240} className="mt-9 flex flex-wrap items-center gap-3">
            <Button href="#work">View live showcases</Button>
            <Button href="#studio" variant="light">
              How we work
            </Button>
          </Reveal>
          <Reveal delay={320}>
            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-[#9E7B4F]/40 pt-7">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#C9A574]">{s.label}</dt>
                  <dd className="mt-2 flex items-baseline gap-1 text-white">
                    <span className="dv-display text-3xl">{s.value}</span>
                    <span className="text-xs text-[#AEB8C7]">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="relative lg:col-span-6">
          <Reveal delay={120} className="relative">
            <div
              data-camera="hero"
              className="dv-camera relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[#1C2B4A] shadow-[0_50px_100px_-40px_rgba(0,0,0,.7)] ring-1 ring-white/10 sm:aspect-square lg:aspect-[4/5]"
            >
              <div className="dv-camera-lens absolute inset-0">
                <SafeImage
                  src={project.images.hero}
                  alt={`${project.title}, ${project.location}: exterior visualization`}
                  className="h-full w-full"
                  imgClassName="object-[30%_50%]"
                  priority
                  fallback={<VillaArt mood="day" />}
                />
              </div>
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B1426]/85 via-[#0B1426]/0 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#D2B07C]">{project.status}</p>
                  <p className="dv-display mt-2 text-3xl text-white sm:text-4xl">{project.title}</p>
                  <p className="mt-1 text-sm text-[#E2E6EC]">
                    {project.location} · Developed by {project.client.name}
                  </p>
                </div>
                <a
                  href={`#${project.id}`}
                  onClick={open}
                  className={cx(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2B07C]",
                    BRONZE_BG
                  )}
                  aria-label={`Open the ${project.title} building experience`}
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                    <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            </div>
          </Reveal>
          <div data-parallax="-0.08" className="absolute -left-4 top-10 hidden sm:block lg:-left-10">
            <Reveal delay={420} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#13203B]/80 p-3 pr-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,.6)] backdrop-blur-md">
              <div className="flex -space-x-2">
                {project.materials.map((m) => (
                  <span
                    key={m.id}
                    className={cx("h-8 w-8 rounded-full border-2 border-[#13203B]", `dv-tex-${m.texture}`)}
                    style={{ backgroundColor: m.tone }}
                    title={m.name}
                  />
                ))}
              </div>
              <div>
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#C9A574]">Material palette</p>
                <p className="text-sm font-medium text-white">{project.materials.map((m) => m.name).join(" · ")}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="relative border-t border-[#9E7B4F]/40 bg-[#F7F5F0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-3 px-5 py-5 text-sm text-[#55606E] sm:px-8">
          <p className="font-semibold uppercase tracking-[0.18em] text-[#7C5F3A] text-[0.7rem]">Built for</p>
          {["Property developers", "Architects", "Off-plan sales teams", "Investors & buyers"].map((t) => (
            <p key={t} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#9E7B4F]" />
              {t}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * 9. PROJECT STATE + BUILDING EXPERIENCE
 *
 *  The active project (App state) drives everything below. The building
 *  experience has two synchronised layers:
 *   • Photo: rendered images per view, with camera moves and hotspots.
 *   • Model: an architectural massing model generated from `levels`, with
 *     exploded levels, cut-away rooms, material focus and zone callouts.
 *  If a view has no image (or it fails to load), the model is shown instead.
 * ------------------------------------------------------------------------- */
const ProjectContext = React.createContext({ activeId: null, openProject: () => {} });
const useProjects = () => React.useContext(ProjectContext);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const LEVEL_H = 34; // plan units (≈ 3.4 m)
const SLAB = 3;
const EXPLODE = 78;
const WALL_CUT = 11;
const WALL_T = 1.4;

function normalizeProject(p) {
  const levels = Array.isArray(p.levels) ? p.levels : [];
  const allZones = levels.flatMap((l) => l.zones || []);
  let views = Array.isArray(p.views) && p.views.length ? p.views : null;
  if (!views) {
    views = [
      {
        id: "overview",
        label: "Overview",
        level: null,
        image: (p.images && p.images.hero) || p.cover,
        title: p.title,
        body: p.summary,
      },
      ...levels.map((l) => ({ id: `level-${l.id}`, label: l.name, level: l.id, zones: (l.zones || []).map((z) => z.id), title: l.name })),
    ];
  }
  views = views.map((v) => ({ zones: [], facts: [], hotspots: [], cam: { s: 1, x: 0, y: 0 }, body: "", ...v }));
  const site =
    p.site ||
    (allZones.length
      ? { w: Math.max(...allZones.map((z) => z.x + z.w)) + 12, d: Math.max(...allZones.map((z) => z.y + z.h)) + 12 }
      : { w: 200, d: 120 });
  return {
    images: {},
    specs: [],
    materials: [],
    deliverables: [],
    stack: [],
    categories: [],
    trees: [],
    features: [],
    presenter: "",
    liveUrl: "",
    figuresNote: "",
    client: { name: "", role: "" },
    ...p,
    levels: levels.map((l, i) => ({ short: `L${i}`, zones: [], ...l })),
    views,
    site,
  };
}

const findSpec = (project, re) => (project.specs || []).find((s) => re.test(s.label));
const specText = (s) => (s ? `${s.label} ${s.value} ${s.unit || ""}`.trim() : "");

/* ---------- Geometry ---------- */
const poly = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

function zonesBox(zones) {
  if (!zones.length) return null;
  return zones.reduce(
    (b, z) => ({ x0: Math.min(b.x0, z.x), y0: Math.min(b.y0, z.y), x1: Math.max(b.x1, z.x + z.w), y1: Math.max(b.y1, z.y + z.h) }),
    { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  );
}

function buildGeometry(project) {
  const { site, levels } = project;
  const span = site.w + site.d;
  const maxZ = levels.length * LEVEL_H + EXPLODE + 34;
  const k = Math.min(1180 / (span * 0.866), 760 / (span * 0.5 + maxZ));
  const cx = 800 - ((site.w - site.d) / 2) * 0.866 * k;
  const cy = 450 + (maxZ * k - span * 0.5 * k) / 2;
  const P = (x, y, z = 0) => [cx + (x - y) * 0.866 * k, cy + (x + y) * 0.5 * k - z * k];
  const lv = levels.map((l, i) => {
    const onSlab = l.zones.filter((z) => z.kind !== "pool");
    return { ...l, index: i, z0: i * LEVEL_H, box: zonesBox(onSlab.length ? onSlab : l.zones) };
  });
  const building = zonesBox(lv.filter((l) => !l.roof).flatMap((l) => l.zones.filter((z) => !z.kind)));
  return { P, k, lv, building };
}

function boxFaces(P, x, y, w, d, z, h) {
  return {
    top: [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)],
    right: [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)],
    front: [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)],
  };
}

const depth = (b) => b.x + b.w / 2 + (b.y + b.d / 2);

/** Camera that frames the active zones (or level) inside the 1600 × 900 board. */
function modelCamera(geo, levelId, zoneIds) {
  const level = geo.lv.find((l) => l.id === levelId);
  if (!level) return { s: 1, tx: 0, ty: 0 };
  const zones = zoneIds.length ? level.zones.filter((z) => zoneIds.includes(z.id)) : level.zones;
  if (!zones.length) return { s: 1, tx: 0, ty: 0 };
  const pts = zones.flatMap((z) => [
    geo.P(z.x, z.y, level.z0),
    geo.P(z.x + z.w, z.y, level.z0),
    geo.P(z.x, z.y + z.h, level.z0),
    geo.P(z.x + z.w, z.y + z.h, level.z0),
    geo.P(z.x, z.y, level.z0 + LEVEL_H),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const bw = Math.max(...xs) - Math.min(...xs) + 260;
  const bh = Math.max(...ys) - Math.min(...ys) + 240;
  const s = clamp(Math.min(1600 / bw, 900 / bh), 1, 2.1);
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const my = (Math.max(...ys) + Math.min(...ys)) / 2 - 10;
  const tx = clamp(800 - s * mx, 1600 * (1 - s), 0);
  const ty = clamp(450 - s * my, 900 * (1 - s), 0);
  return { s, tx, ty };
}

/* ---------- Model rendering ---------- */
function faceFill(mat, face, uid) {
  if (mat === "glass") return `url(#${uid}-glass-${face === "top" ? "right" : face})`;
  if (mat === "oak") return face === "top" ? `url(#${uid}-oakf)` : `url(#${uid}-oakv)`;
  if (mat === "travertine") return face === "top" ? `url(#${uid}-trav)` : face === "right" ? "#E6DAC4" : "#D6C8AF";
  if (mat === "concrete") return face === "top" ? "#F3EFE7" : face === "right" ? "#E9E3D8" : "#D9D1C3";
  return face === "top" ? "#F7F3EC" : face === "right" ? "#F0EAE0" : "#DFD7C9"; // plaster
}

function Face({ pts, mat, face, uid, focus, s, mullions = 0 }) {
  const d = poly(pts);
  const dim = focus !== "all" && mat !== focus;
  const match = focus !== "all" && mat === focus;
  return (
    <g>
      <polygon points={d} fill={faceFill(mat, face, uid)} />
      {face === "front" && <polygon points={d} fill="#13203B" opacity={mat === "glass" ? 0.04 : 0.06} />}
      {mat === "glass" && face !== "top" && <polygon points={d} fill={`url(#${uid}-glass-hi)`} />}
      {mullions > 0 &&
        Array.from({ length: mullions - 1 }).map((_, i) => {
          const t = (i + 1) / mullions;
          const a = [pts[0][0] + (pts[1][0] - pts[0][0]) * t, pts[0][1] + (pts[1][1] - pts[0][1]) * t];
          const b = [pts[3][0] + (pts[2][0] - pts[3][0]) * t, pts[3][1] + (pts[2][1] - pts[3][1]) * t];
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#18222E" strokeOpacity=".55" strokeWidth={0.9 / s} />;
        })}
      <polygon points={d} fill="#F7F5F0" style={{ opacity: dim ? 0.66 : 0, transition: `opacity .7s ${EASE}` }} />
      <polygon
        points={d}
        fill="none"
        stroke={match ? C.bronze : "#13203B"}
        strokeOpacity={match ? 1 : 0.28}
        strokeWidth={(match ? 1.8 : 0.7) / s}
        strokeLinejoin="round"
        style={{ transition: `stroke-opacity .7s ${EASE}` }}
      />
    </g>
  );
}

/** One extruded box. mats = { top, right, front }. */
function Box({ P, b, mats, uid, focus, s, glassBays = 0 }) {
  const f = boxFaces(P, b.x, b.y, b.w, b.d, b.z, b.h);
  const bays = (len) => (glassBays ? Math.max(1, Math.round(len / glassBays)) : 0);
  return (
    <g>
      <Face pts={f.right} mat={mats.right} face="right" uid={uid} focus={focus} s={s} mullions={mats.right === "glass" ? bays(b.d) : 0} />
      <Face pts={f.front} mat={mats.front} face="front" uid={uid} focus={focus} s={s} mullions={mats.front === "glass" ? bays(b.w) : 0} />
      <Face pts={f.top} mat={mats.top} face="top" uid={uid} focus={focus} s={s} />
    </g>
  );
}

/** Builds the list of boxes for a level in either "solid" or "cutaway" mode. */
function levelParts(level, building, cutaway) {
  const parts = [];
  const bb = level.box;
  const onEdge = (z) => ({
    back: bb && Math.abs(z.y - bb.y0) < 0.5,
    left: bb && Math.abs(z.x - bb.x0) < 0.5,
    front: bb && Math.abs(z.y + z.h - bb.y1) < 0.5,
    right: bb && Math.abs(z.x + z.w - bb.x1) < 0.5,
  });
  const z0 = level.z0;

  if (!level.roof && bb) {
    parts.push({ key: "slab", x: bb.x0 - 1.5, y: bb.y0 - 1.5, w: bb.x1 - bb.x0 + 3, d: bb.y1 - bb.y0 + 3, z: z0, h: SLAB, mats: { top: "concrete", right: "concrete", front: "concrete" }, order: -1 });
  }

  level.zones.forEach((zn) => {
    const e = onEdge(zn);
    if (zn.kind === "pool") {
      parts.push({ key: `${zn.id}-coping`, zone: zn.id, x: zn.x - 4, y: zn.y - 4, w: zn.w + 8, d: zn.h + 8, z: z0, h: 2.2, mats: { top: "travertine", right: "travertine", front: "travertine" }, pool: true });
      return;
    }
    if (zn.kind === "terrace" || zn.kind === "pergola") {
      parts.push({ key: `${zn.id}-deck`, zone: zn.id, x: zn.x, y: zn.y, w: zn.w, d: zn.h, z: z0, h: SLAB, mats: { top: "travertine", right: "concrete", front: "concrete" } });
      const H = 11;
      if (e.back) parts.push({ key: `${zn.id}-bb`, x: zn.x, y: zn.y, w: zn.w, d: 0.8, z: z0 + SLAB, h: H, mats: { top: "glass", right: "glass", front: "glass" }, rail: true });
      if (e.left) parts.push({ key: `${zn.id}-bl`, x: zn.x, y: zn.y, w: 0.8, d: zn.h, z: z0 + SLAB, h: H, mats: { top: "glass", right: "glass", front: "glass" }, rail: true });
      if (zn.kind === "pergola") {
        const ph = 26;
        [
          [zn.x + 2, zn.y + 2],
          [zn.x + zn.w - 4, zn.y + 2],
          [zn.x + 2, zn.y + zn.h - 4],
          [zn.x + zn.w - 4, zn.y + zn.h - 4],
        ].forEach(([px, py], i) =>
          parts.push({ key: `${zn.id}-post${i}`, x: px, y: py, w: 2, d: 2, z: z0 + SLAB, h: ph, mats: { top: "oak", right: "oak", front: "oak" } })
        );
        for (let yy = zn.y + 2, i = 0; yy < zn.y + zn.h - 2; yy += 4.5, i++) {
          parts.push({ key: `${zn.id}-louvre${i}`, x: zn.x + 1, y: yy, w: zn.w - 2, d: 1.4, z: z0 + SLAB + ph, h: 2.2, mats: { top: "oak", right: "oak", front: "oak" }, order: 1000 });
        }
      }
      if (e.front) parts.push({ key: `${zn.id}-bf`, x: zn.x, y: zn.y + zn.h - 0.8, w: zn.w, d: 0.8, z: z0 + SLAB, h: H, mats: { top: "glass", right: "glass", front: "glass" }, rail: true, order: 900 });
      if (e.right) parts.push({ key: `${zn.id}-br`, x: zn.x + zn.w - 0.8, y: zn.y, w: 0.8, d: zn.h, z: z0 + SLAB, h: H, mats: { top: "glass", right: "glass", front: "glass" }, rail: true, order: 900 });
      return;
    }
    if (zn.kind === "core") {
      parts.push({ key: `${zn.id}-core`, zone: zn.id, x: zn.x, y: zn.y, w: zn.w, d: zn.h, z: z0, h: 27, mats: { top: "concrete", right: e.right ? zn.facade || "plaster" : "plaster", front: e.front ? zn.facade || "plaster" : "plaster" } });
      return;
    }

    // Indoor room
    const fz = z0 + SLAB;
    if (cutaway) {
      parts.push({ key: `${zn.id}-floor`, zone: zn.id, floorOf: zn.id, x: zn.x, y: zn.y, w: zn.w, d: zn.h, z: fz, h: 0.01, mats: { top: zn.floor || "travertine", right: "concrete", front: "concrete" }, order: -0.5 });
      const ext = (edge) => (e[edge] ? zn.facade || "plaster" : "plaster");
      const t = WALL_T;
      parts.push({ key: `${zn.id}-wb`, x: zn.x, y: zn.y, w: zn.w, d: t, z: fz, h: WALL_CUT, mats: { top: "concrete", right: ext("back"), front: ext("back") }, bays: 18 });
      parts.push({ key: `${zn.id}-wl`, x: zn.x, y: zn.y, w: t, d: zn.h, z: fz, h: WALL_CUT, mats: { top: "concrete", right: ext("left"), front: ext("left") }, bays: 18 });
      parts.push({ key: `${zn.id}-wf`, x: zn.x, y: zn.y + zn.h - t, w: zn.w, d: t, z: fz, h: e.front ? WALL_CUT * 0.55 : WALL_CUT, mats: { top: "concrete", right: ext("front"), front: ext("front") }, bays: 18 });
      parts.push({ key: `${zn.id}-wr`, x: zn.x + zn.w - t, y: zn.y, w: t, d: zn.h, z: fz, h: e.right ? WALL_CUT * 0.55 : WALL_CUT, mats: { top: "concrete", right: ext("right"), front: ext("right") }, bays: 18 });
    } else {
      parts.push({
        key: `${zn.id}-mass`,
        zone: zn.id,
        x: zn.x,
        y: zn.y,
        w: zn.w,
        d: zn.h,
        z: fz,
        h: LEVEL_H - SLAB,
        mats: { top: "concrete", right: e.right ? zn.facade || "plaster" : "plaster", front: e.front ? zn.facade || "plaster" : "plaster" },
        bays: 16,
      });
    }
  });

  // Painter's order: slab first, then by depth; explicit `order` overrides.
  return parts.sort((a, b) => (a.order ?? depth(a)) - (b.order ?? depth(b)));
}

function Tree({ P, x, y, uid, s }) {
  const base = P(x, y, 0);
  const top = P(x, y, 22);
  const r = 15;
  return (
    <g>
      <ellipse cx={base[0] + 10} cy={base[1] + 3} rx={r * 1.1} ry={r * 0.45} fill="#13203B" opacity=".09" />
      <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke="#6B5A45" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={top[0]} cy={top[1] - r * 0.4} r={r} fill={`url(#${uid}-tree)`} opacity=".92" />
      <circle cx={top[0] - r * 0.25} cy={top[1] - r * 0.7} r={r * 0.45} fill="#FFFFFF" opacity=".12" />
      <circle cx={top[0]} cy={top[1] - r * 0.4} r={r} fill="none" stroke="#2F3A24" strokeOpacity=".25" strokeWidth={0.7 / s} />
    </g>
  );
}

function DimensionLine({ a, b, label, offset, s, angle }) {
  const mx = (a[0] + b[0]) / 2 + offset[0];
  const my = (a[1] + b[1]) / 2 + offset[1];
  const A = [a[0] + offset[0], a[1] + offset[1]];
  const B = [b[0] + offset[0], b[1] + offset[1]];
  const tick = 6;
  return (
    <g>
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#D8DEE8" strokeOpacity=".6" strokeWidth={0.8 / s} />
      {[A, B].map((p, i) => (
        <line key={i} x1={p[0] - tick} y1={p[1] + tick} x2={p[0] + tick} y2={p[1] - tick} stroke="#C9A574" strokeOpacity=".9" strokeWidth={1 / s} />
      ))}
      <text
        x={mx}
        y={my}
        transform={`rotate(${angle} ${mx} ${my})`}
        textAnchor="middle"
        dy={angle > 0 ? 18 / s : 18 / s}
        fontSize={11.5 / s}
        letterSpacing={1.4 / s}
        fontWeight="600"
        fill="#E7D3B0"
        fillOpacity=".95"
        style={{ fontFamily: "inherit", textTransform: "uppercase" }}
      >
        {label}
      </text>
    </g>
  );
}

function ModelDefs({ uid, k }) {
  const iso = `matrix(${(0.866 * k).toFixed(4)} ${(0.5 * k).toFixed(4)} ${(-0.866 * k).toFixed(4)} ${(0.5 * k).toFixed(4)} 0 0)`;
  return (
    <defs>
      <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0C1528" />
        <stop offset=".55" stopColor="#15223D" />
        <stop offset="1" stopColor="#1C2B48" />
      </linearGradient>
      <radialGradient id={`${uid}-sun`} cx=".78" cy=".12" r=".6">
        <stop offset="0" stopColor="#E9C690" stopOpacity=".30" />
        <stop offset=".45" stopColor="#C9A574" stopOpacity=".08" />
        <stop offset="1" stopColor="#C9A574" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${uid}-trav`} width="14" height="9" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <rect width="14" height="9" fill="#ECE2D0" />
        <rect x="0" y="0" width="7" height="4.5" fill="#E8DDC9" />
        <rect x="7" y="4.5" width="7" height="4.5" fill="#EFE6D6" />
        <path d="M0 0H14M0 4.5H14M0 0V9M7 0V9" stroke="#C9B998" strokeWidth=".18" strokeOpacity=".8" />
      </pattern>
      <pattern id={`${uid}-oakf`} width="24" height="2.2" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <rect width="24" height="2.2" fill="#C29C6E" />
        <rect y="1.1" width="24" height="1.1" fill="#BA9466" />
        <path d="M0 0H24M9 0V1.1M19 1.1V2.2" stroke="#8D6A44" strokeWidth=".12" strokeOpacity=".7" />
      </pattern>
      <pattern id={`${uid}-oakv`} width="4.2" height="40" patternUnits="userSpaceOnUse">
        <rect width="4.2" height="40" fill="#B98F5F" />
        <rect width="2.6" height="40" fill="#C9A273" />
        <rect x="2.6" width=".6" height="40" fill="#7A5733" opacity=".55" />
      </pattern>
      <linearGradient id={`${uid}-glass-right`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9EB8BC" />
        <stop offset=".55" stopColor="#4F6F7C" />
        <stop offset="1" stopColor="#24394A" />
      </linearGradient>
      <linearGradient id={`${uid}-glass-front`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7F9DA5" />
        <stop offset=".6" stopColor="#3A5566" />
        <stop offset="1" stopColor="#1C2E3E" />
      </linearGradient>
      <linearGradient id={`${uid}-glass-hi`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity=".42" />
        <stop offset=".28" stopColor="#FFFFFF" stopOpacity=".06" />
        <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".22" />
        <stop offset=".56" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#A9D3CF" />
        <stop offset=".5" stopColor="#6FAFB2" />
        <stop offset="1" stopColor="#3D8590" />
      </linearGradient>
      <radialGradient id={`${uid}-tree`} cx=".38" cy=".32" r=".75">
        <stop offset="0" stopColor="#A6B087" />
        <stop offset=".6" stopColor="#7D8862" />
        <stop offset="1" stopColor="#5A6545" />
      </radialGradient>
      <linearGradient id={`${uid}-plinth`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F1ECE2" />
        <stop offset="1" stopColor="#E6DECF" />
      </linearGradient>
      <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
    </defs>
  );
}

function BuildingModel({ project, levelId, zoneIds, focus }) {
  const uid = safeId(useId());
  const hostRef = useRef(null);
  const [ui, setUi] = useState(1);
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    const apply = (w) => setUi(clamp(1150 / (w || 1200), 1, 2.8));
    safely(() => apply(el.getBoundingClientRect().width));
    if (typeof window.ResizeObserver !== "function") {
      const onResize = () => safely(() => apply(el.getBoundingClientRect().width));
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }
    const ro = safely(() => new window.ResizeObserver((entries) => entries && entries[0] && apply(entries[0].contentRect.width)), null);
    if (!ro) return undefined;
    safely(() => ro.observe(el));
    return () => safely(() => ro.disconnect());
  }, []);
  const geo = useMemo(() => buildGeometry(project), [project]);
  const { P, k, lv, building } = geo;
  const activeIdx = lv.findIndex((l) => l.id === levelId);
  const cam = useMemo(() => modelCamera(geo, levelId, zoneIds), [geo, levelId, zoneIds]);
  const s = cam.s / ui; // divisor used for strokes & labels so they stay crisp at any zoom/size
  const site = project.site;

  const partsByLevel = useMemo(
    () => lv.map((l) => levelParts(l, building, activeIdx === l.index)),
    [lv, building, activeIdx]
  );

  const plot = findSpec(project, /plot|site|land/i);
  const footprint = findSpec(project, /footprint|built|gfa|area/i);
  const highlightZones = activeIdx >= 0 ? lv[activeIdx].zones.filter((z) => zoneIds.includes(z.id)) : [];
  const trees = project.trees || [];
  const bcenter = building ? building.x0 + building.y0 + (building.x1 - building.x0 + building.y1 - building.y0) / 2 : 0;

  return (
    <div ref={hostRef} className="absolute inset-0 flex items-center overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <ModelDefs uid={`${uid}b`} k={k} />
        <rect width="1600" height="900" fill={`url(#${uid}b-bg)`} />
        <rect width="1600" height="900" fill={`url(#${uid}b-sun)`} />
        <g stroke="#FFFFFF" strokeOpacity=".035">
          {Array.from({ length: 15 }).map((_, i) => (
            <line key={i} x1={(i + 1) * 106.7} y1="0" x2={(i + 1) * 106.7} y2="900" />
          ))}
        </g>
      </svg>
      <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
        <div
          className="absolute inset-0"
          style={{
            transformOrigin: "0 0",
            transform: `translate(${(cam.tx / 16).toFixed(3)}%, ${(cam.ty / 9).toFixed(3)}%) scale(${cam.s.toFixed(4)})`,
            transition: `transform 1.25s ${EASE}`,
          }}
        >
          <svg viewBox="0 0 1600 900" className="block h-full w-full" style={{ overflow: "visible" }}>
            <ModelDefs uid={uid} k={k} />
            {/* Site plinth */}
            <g>
              {(() => {
                const f = boxFaces(P, 0, 0, site.w, site.d, -7, 7);
                return (
                  <>
                    <polygon points={poly(f.right)} fill="#5E5648" />
                    <polygon points={poly(f.front)} fill="#463F35" />
                    <polygon points={poly(f.top)} fill={`url(#${uid}-plinth)`} />
                    <polygon points={poly(f.top)} fill="none" stroke="#9E7B4F" strokeOpacity=".7" strokeWidth={1 / s} strokeDasharray={`${6 / s} ${5 / s}`} />
                  </>
                );
              })()}
              {building && (
                <polygon
                  points={poly([P(building.x0 + 10, building.y0 + 4), P(building.x1 + 26, building.y0 + 4), P(building.x1 + 26, building.y1 + 10), P(building.x0 + 10, building.y1 + 10)])}
                  fill="#13203B"
                  opacity=".55"
                  filter={`url(#${uid}-soft)`}
                />
              )}
              {footprint && building && (
                <DimensionLine a={P(building.x0, site.d)} b={P(building.x1, site.d)} offset={[-11, 19]} label={specText(footprint)} s={s} angle={30} />
              )}
              {plot && <DimensionLine a={P(0, site.d)} b={P(site.w, site.d)} offset={[-27, 47]} label={specText(plot)} s={s} angle={30} />}
            </g>

            {/* Trees behind the building */}
            {trees
              .filter(([x, y]) => x + y < bcenter)
              .map(([x, y], i) => (
                <Tree key={`tb${i}`} P={P} x={x} y={y} uid={uid} s={s} />
              ))}

            {/* Levels */}
            {lv.map((l, li) => {
              const above = activeIdx >= 0 && li > activeIdx;
              const lift = above ? EXPLODE + (li - activeIdx - 1) * 18 : 0;
              const opacity = activeIdx < 0 ? 1 : above ? 0.13 : li === activeIdx ? 1 : 0.92;
              return (
                <g
                  key={l.id}
                  style={{
                    transform: `translate(0px, ${(-lift * k).toFixed(1)}px)`,
                    opacity,
                    transition: `transform 1.1s ${EASE}, opacity .8s ${EASE}`,
                  }}
                >
                  {partsByLevel[li].map((part) => (
                    <g key={part.key}>
                      <Box P={P} b={part} mats={part.mats} uid={uid} focus={focus} s={s} glassBays={part.bays || (part.rail ? 14 : 0)} />
                      {part.pool && (
                        <>
                          <polygon
                            points={poly([P(part.x + 4, part.y + 4, part.z + 2.25), P(part.x + part.w - 4, part.y + 4, part.z + 2.25), P(part.x + part.w - 4, part.y + part.d - 4, part.z + 2.25), P(part.x + 4, part.y + part.d - 4, part.z + 2.25)])}
                            fill={`url(#${uid}-water)`}
                          />
                          <polygon
                            points={poly([P(part.x + 4, part.y + 4, part.z + 2.25), P(part.x + part.w - 4, part.y + 4, part.z + 2.25), P(part.x + part.w - 4, part.y + part.d - 4, part.z + 2.25), P(part.x + 4, part.y + part.d - 4, part.z + 2.25)])}
                            fill={`url(#${uid}-glass-hi)`}
                            opacity=".7"
                          />
                        </>
                      )}
                      {part.floorOf && zoneIds.includes(part.floorOf) && li === activeIdx && (
                        <polygon
                          points={poly(boxFaces(P, part.x, part.y, part.w, part.d, part.z, 0.02).top)}
                          fill={C.bronze}
                          fillOpacity=".26"
                          stroke={C.bronze}
                          strokeWidth={2 / s}
                          className="dv-zone-pulse"
                        />
                      )}
                    </g>
                  ))}
                  {/* Level datum */}
                  {l.box && (
                    <g>
                      {(() => {
                        const p = P(l.box.x0, l.box.y1, l.z0 + LEVEL_H * 0.45);
                        return (
                          <>
                            <line x1={p[0] - 14} y1={p[1]} x2={p[0] - 64 / s} y2={p[1]} stroke="#D8DEE8" strokeOpacity=".5" strokeWidth={0.8 / s} />
                            <text x={p[0] - 70 / s} y={p[1]} dy={4 / s} textAnchor="end" fontSize={12 / s} fontWeight="700" letterSpacing={1.2 / s} fill={li === activeIdx ? "#D2B07C" : "#C3CBD8"} style={{ fontFamily: "inherit" }}>
                              {l.short}
                            </text>
                          </>
                        );
                      })()}
                    </g>
                  )}
                </g>
              );
            })}

            {/* Trees in front of the building */}
            {trees
              .filter(([x, y]) => x + y >= bcenter)
              .map(([x, y], i) => (
                <Tree key={`tf${i}`} P={P} x={x} y={y} uid={uid} s={s} />
              ))}

            {/* Zone callouts (active level never lifts, so these stay aligned) */}
            {highlightZones.map((zn) => {
              const l = lv[activeIdx];
              const zTop = l.z0 + (zn.kind === "pool" ? 3 : zn.kind ? 14 : WALL_CUT + SLAB);
              const p = P(zn.x + zn.w / 2, zn.y + zn.h / 2, zTop);
              const rise = 70 / s;
              const fs = 13 / s;
              const w = (zn.label.length * 7.4 + 26) / s;
              const h = 26 / s;
              return (
                <g key={`lbl-${zn.id}`} className="dv-callout">
                  <circle cx={p[0]} cy={p[1]} r={4 / s} fill={C.bronze} stroke="#FFFFFF" strokeWidth={1.5 / s} />
                  <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - rise} stroke="#D2B07C" strokeWidth={1.2 / s} />
                  <rect x={p[0] - w / 2} y={p[1] - rise - h} width={w} height={h} rx={h / 2} fill="#F7F5F0" stroke="#C9A574" strokeWidth={1 / s} />
                  <text x={p[0]} y={p[1] - rise - h / 2} dy={fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight="600" fill="#13203B" style={{ fontFamily: "inherit" }}>
                    {zn.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ---------- Key plan ---------- */
function KeyPlan({ project, levelId, zoneIds }) {
  const pid = safeId(project.id);
  const level = project.levels.find((l) => l.id === levelId) || project.levels[0];
  if (!level) return null;
  const { w, d } = project.site;
  return (
    <figure>
      <svg viewBox={`-4 -4 ${w + 8} ${d + 8}`} className="block h-auto w-full" role="img" aria-labelledby={`${pid}-kp-t`}>
        <title id={`${pid}-kp-t`}>{`Key plan, ${level.name}: ${level.zones.map((z) => z.label).join(", ")}`}</title>
        <defs>
          <pattern id={`${pid}-kp-hatch`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="3" stroke="#13203B" strokeOpacity=".18" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={w} height={d} fill="none" stroke="#13203B" strokeOpacity=".3" strokeWidth=".6" strokeDasharray="3 2" />
        {level.zones.map((z) => {
          const on = zoneIds.includes(z.id);
          return (
            <g key={z.id}>
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                fill={on ? C.bronze : z.kind && z.kind !== "core" ? `url(#${pid}-kp-hatch)` : "#FFFFFF"}
                fillOpacity={on ? 0.35 : 1}
                stroke="#13203B"
                strokeOpacity={on ? 0.95 : 0.5}
                strokeWidth={on ? 1.3 : 0.6}
                style={{ transition: `fill-opacity .5s ${EASE}` }}
              />
              {z.w > 40 && (
                <text x={z.x + z.w / 2} y={z.y + z.h / 2} dy="2" textAnchor="middle" fontSize="6.5" fontWeight={on ? 700 : 500} fill="#13203B" style={{ fontFamily: "inherit" }}>
                  {z.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex items-center justify-between text-[0.7rem] text-[#55606E]">
        <span>Key plan · {level.name}</span>
        <span>N ↑</span>
      </figcaption>
    </figure>
  );
}

/* ---------- Material focus control (shared with the inspector) ---------- */
function MaterialFocus({ project, focus, setFocus, light = false }) {
  const pid = safeId(project.id);
  const opts = [{ id: "all", name: "All finishes" }, ...project.materials];
  const ids = opts.map((o) => o.id);
  const domId = (id) => `${pid}-mf-${id}`;
  return (
    <div role="radiogroup" aria-label="Focus a material" className="flex flex-wrap gap-2">
      {opts.map((m) => {
        const checked = focus === m.id;
        return (
          <button
            key={m.id}
            id={domId(m.id)}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => setFocus(m.id)}
            onKeyDown={(e) => rovingKey(e, ids, focus, setFocus, domId)}
            className={cx(
              "inline-flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-xs font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
              checked
                ? "border-[#13203B] bg-[#13203B] text-[#F7F5F0]"
                : light
                ? "border-[#13203B]/15 bg-white/80 text-[#13203B] hover:border-[#13203B]/40"
                : "border-[#13203B]/15 text-[#13203B] hover:border-[#13203B]/40"
            )}
          >
            {m.id === "all" ? (
              <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-[conic-gradient(#E4D7C1_0_33%,#B38D61_0_66%,#C4D6D4_0)]" />
            ) : (
              <span aria-hidden="true" className={cx("h-5 w-5 rounded-full ring-1 ring-black/10", `dv-tex-${m.texture}`)} style={{ backgroundColor: m.tone }} />
            )}
            {m.name}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Building experience ---------- */
function BuildingExperience({ project, focus, setFocus }) {
  const pid = safeId(project.id);
  const { views, levels } = project;
  const [viewId, setViewId] = useState(views[0] ? views[0].id : null);
  const [levelId, setLevelId] = useState(views[0] ? views[0].level : null);
  const [hotspotId, setHotspotId] = useState(null);
  const [mode, setMode] = useState("photo");
  const [imgStatus, setImgStatus] = useState({});
  const [evening, setEvening] = useState(false);
  // Projects with plan data (`levels`) also get the interactive massing model;
  // the others are presented as photographic showcases.
  const hasModel = levels.length > 0;

  const view = views.find((v) => v.id === viewId) || null;
  const level = levels.find((l) => l.id === levelId) || null;
  const zoneIds = view && view.level === levelId ? view.zones : [];
  const status = view && view.image ? imgStatus[view.id] || "loading" : "none";
  const photoAvailable = status === "loaded";
  const showPhoto = (!hasModel || mode === "photo") && photoAvailable;
  const hasNight = !!(view && view.nightImage);
  const hotspot = view && view.hotspots.find((h) => h.id === hotspotId);

  const selectView = useCallback(
    (id) => {
      const v = views.find((x) => x.id === id);
      if (!v) return;
      setViewId(id);
      setLevelId(v.level || null);
      setHotspotId(null);
    },
    [views]
  );
  const selectLevel = useCallback(
    (id) => {
      setLevelId(id);
      setHotspotId(null);
      const v = views.find((x) => x.level === id);
      setViewId(v ? v.id : null);
      if (!v) setMode("model");
    },
    [views]
  );
  const step = (dir) => {
    const i = Math.max(0, views.findIndex((v) => v.id === viewId));
    selectView(views[(i + dir + views.length) % views.length].id);
  };

  const onImg = (id, st) => setImgStatus((m) => (m[id] === st ? m : { ...m, [id]: st }));

  // Close hotspot with Escape.
  useEffect(() => {
    if (!hotspotId) return undefined;
    const onKey = (e) => e.key === "Escape" && setHotspotId(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hotspotId]);

  const viewIds = views.map((v) => v.id);
  const viewTab = (id) => `${pid}-view-${id}`;
  const levelsTopDown = [...levels].reverse();
  const levelIds = levelsTopDown.map((l) => l.id);
  const levelDom = (id) => `${pid}-lvl-${id}`;
  const modeIds = ["photo", "model"];
  const modeDom = (id) => `${pid}-mode-${id}`;
  const viewIndex = Math.max(0, viewIds.indexOf(viewId));

  return (
    <div className="mt-10">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label={`${project.title}: views`} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {views.map((v) => {
            const selected = v.id === viewId;
            return (
              <button
                key={v.id}
                id={viewTab(v.id)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${pid}-view-panel`}
                tabIndex={selected || (!view && v.id === viewIds[0]) ? 0 : -1}
                onClick={() => selectView(v.id)}
                onKeyDown={(e) => rovingKey(e, viewIds, viewId || viewIds[0], selectView, viewTab)}
                className={cx(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                  selected ? `${BRONZE_BG} text-white shadow-[inset_0_1px_0_rgba(255,255,255,.2),0_8px_18px_-10px_rgba(118,87,52,.8)]` : "text-[#55606E] hover:bg-white hover:text-[#13203B]"
                )}
              >
                {v.label}
              </button>
            );
          })}
        </div>
        {project.materials.length > 0 && <MaterialFocus project={project} focus={focus} setFocus={setFocus} />}
      </div>

      {/* Stage */}
      <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-[28px] bg-[#101B33] shadow-[0_2px_4px_rgba(19,32,59,.08),0_50px_100px_-40px_rgba(11,20,38,.75)] ring-1 ring-[#9E7B4F]/30 sm:aspect-[16/9]">
        {/* Model layer */}
        <div className="absolute inset-0" style={{ opacity: showPhoto ? 0 : 1, transition: `opacity .9s ${EASE}` }}>
          {hasModel ? (
            <BuildingModel project={project} levelId={levelId} zoneIds={zoneIds} focus={focus} />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_70%_20%,rgba(201,165,116,.18),transparent_55%),linear-gradient(180deg,#0C1528,#1C2B48)] px-6 text-center">
              <DeviroMark className="h-12 w-12" onDark />
              <p className="dv-display text-2xl text-white">{project.title}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A574]">{status === "error" ? "Image unavailable" : "Loading view"}</p>
            </div>
          )}
        </div>

        {/* Photo layer */}
        <div className="absolute inset-0" style={{ containerType: "size", opacity: showPhoto ? 1 : 0, transition: `opacity .9s ${EASE}`, pointerEvents: showPhoto ? "auto" : "none" }}>
          <div className="dv-cover">
            {views.map((v) => {
              if (!v.image) return null;
              const active = v.id === viewId;
              const c = v.cam || { s: 1, x: 0, y: 0 };
              const s = active ? c.s : c.s * 1.07;
              return (
                <div
                  key={v.id}
                  className="absolute inset-0"
                  aria-hidden={!active}
                  style={{
                    opacity: active ? 1 : 0,
                    transform: `scale(${s}) translate(${c.x}%, ${c.y}%)`,
                    transition: `opacity 1s ${EASE}, transform 1.6s ${EASE}`,
                    zIndex: active ? 2 : 1,
                  }}
                >
                  <div className="absolute inset-0" style={{ background: (evening && v.nightBackground) || v.background || "transparent", transition: `background-color .9s ${EASE}` }} />
                  <img
                    src={v.image}
                    alt={v.alt || `${project.title}: ${v.label}`}
                    loading={v.id === views[0].id ? "eager" : "lazy"}
                    decoding="async"
                    draggable="false"
                    onLoad={() => onImg(v.id, "loaded")}
                    onError={() => onImg(v.id, "error")}
                    className={cx("absolute inset-0 h-full w-full select-none", v.fit === "contain" ? "object-contain" : "object-cover")}
                    style={{ objectPosition: v.position || "50% 50%", opacity: evening && v.nightImage ? 0 : 1, transition: `opacity .9s ${EASE}` }}
                  />
                  {v.nightImage && (
                    <img
                      src={v.nightImage}
                      alt={evening ? `${v.alt || v.title}, evening` : ""}
                      aria-hidden={!evening}
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                      className={cx("absolute inset-0 h-full w-full select-none", v.fit === "contain" ? "object-contain" : "object-cover")}
                      style={{ objectPosition: v.position || "50% 50%", opacity: evening ? 1 : 0, transition: `opacity .9s ${EASE}` }}
                    />
                  )}
                  {active && showPhoto &&
                    v.hotspots.map((h, i) => {
                      const on = hotspotId === h.id;
                      const dim = focus !== "all" && h.material !== focus;
                      return (
                        <div key={h.id} className="absolute" style={{ left: `${h.x}%`, top: `${h.y}%`, transform: `translate(-50%, -50%) scale(${1 / s})`, zIndex: on ? 3 : 1 }}>
                          <button
                            type="button"
                            aria-pressed={on}
                            aria-label={h.name}
                            onClick={() => setHotspotId(on ? null : h.id)}
                            className={cx(
                              "dv-hotspot relative flex h-8 w-8 items-center justify-center rounded-full border border-white/90 backdrop-blur-sm transition-[opacity,transform,background-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                              on ? "scale-110 bg-[#9E7B4F]" : "bg-[#13203B]/35 hover:bg-[#13203B]/55",
                              dim && !on ? "opacity-35" : "opacity-100"
                            )}
                            style={{ animationDelay: `${i * 0.25}s` }}
                          >
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white" />
                          </button>
                          {on && (
                            <span
                              aria-hidden="true"
                              className={cx(
                                "pointer-events-none absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-[#F7F5F0] px-3 py-1.5 text-xs font-semibold text-[#13203B] shadow-lg sm:block",
                                h.x > 60 ? "right-11" : "left-11"
                              )}
                            >
                              {h.name}
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#13203B]/30 via-transparent to-[#13203B]/40" />
        </div>

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5">
          <div className="hidden rounded-2xl bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md px-4 py-2.5 sm:block">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#D2B07C]">
              {hasModel ? (showPhoto ? (level ? level.name : "Whole building") : "Illustrative massing model") : view ? view.label : project.title}
            </p>
            <p className="dv-display text-base text-white sm:text-lg">{view ? view.title || view.label : level ? level.name : project.title}</p>
          </div>
          <div className="pointer-events-auto ml-auto flex flex-col items-end gap-2">
          {hasNight && (
            <div role="radiogroup" aria-label="Lighting" className="flex rounded-full bg-[#0B1426]/70 p-1 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md">
              {[
                ["day", "Day"],
                ["evening", "Evening"],
              ].map(([id, label]) => {
                const checked = (id === "evening") === evening;
                return (
                  <button
                    key={id}
                    id={`${pid}-light-${id}`}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => setEvening(id === "evening")}
                    onKeyDown={(e) => {
                      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                      e.preventDefault();
                      setEvening(!evening);
                      focusEl(document.getElementById(`${pid}-light-${evening ? "day" : "evening"}`));
                    }}
                    className={cx(
                      "rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F] sm:px-3.5",
                      checked ? `${BRONZE_BG} text-white` : "text-white/80 hover:text-white"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
          {hasModel && (
          <div role="radiogroup" aria-label="Presentation" className="flex rounded-full bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md p-1">
            {modeIds.map((m) => {
              const checked = (m === "photo" && showPhoto) || (m === "model" && !showPhoto);
              const disabled = m === "photo" && !photoAvailable;
              return (
                <button
                  key={m}
                  id={modeDom(m)}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-disabled={disabled || undefined}
                  title={disabled ? (status === "loading" ? "Loading render…" : "No render for this view yet") : undefined}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => !disabled && setMode(m)}
                  onKeyDown={(e) => {
                    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                    e.preventDefault();
                    const next = showPhoto ? "model" : "photo";
                    if (next === "photo" && !photoAvailable) return;
                    setMode(next);
                    focusEl(document.getElementById(modeDom(next)));
                  }}
                  className={cx(
                    "rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F] sm:px-3.5",
                    checked ? `${BRONZE_BG} text-white` : "text-white/80 hover:text-white",
                    disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  {m === "photo" ? "Render" : "Model"}
                </button>
              );
            })}
          </div>
          )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3 sm:p-5">
          {project.specs.length > 0 && (
            <dl className="hidden gap-px overflow-hidden rounded-2xl bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md sm:flex">
              {project.specs.map((sp) => (
                <div key={sp.label} className="border-r border-white/10 px-4 py-2 last:border-r-0">
                  <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[#D2B07C]">{sp.label}</dt>
                  <dd className="text-sm text-white">
                    <span className="dv-display text-lg">{sp.value}</span> <span className="text-[0.7rem] text-[#AEB8C7]">{sp.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="pointer-events-auto absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md p-1 sm:bottom-5">
            <button type="button" onClick={() => step(-1)} aria-label="Previous view" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
              <span aria-hidden="true">←</span>
            </button>
            <span className="min-w-[3.2rem] text-center text-xs font-semibold tabular-nums text-white" aria-live="polite">
              {String(viewIndex + 1).padStart(2, "0")} / {String(views.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next view" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <div id={`${pid}-view-panel`} role="tabpanel" aria-labelledby={view ? viewTab(view.id) : undefined} className="mt-6 grid gap-6 lg:grid-cols-12">
        {levels.length > 0 && (
          <div className="lg:col-span-3">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">Levels</p>
            <div role="radiogroup" aria-label="Choose a level" className="mt-3 space-y-1.5">
              {levelsTopDown.map((l) => {
                const checked = l.id === levelId;
                return (
                  <button
                    key={l.id}
                    id={levelDom(l.id)}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked || (!levelId && l.id === levelIds[levelIds.length - 1]) ? 0 : -1}
                    onClick={() => selectLevel(l.id)}
                    onKeyDown={(e) => rovingKey(e, levelIds, levelId || levelIds[levelIds.length - 1], selectLevel, levelDom)}
                    className={cx(
                      "group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                      checked ? "border-[#13203B] bg-[#13203B] text-[#F7F5F0]" : "border-[#13203B]/12 bg-white/60 text-[#13203B] hover:border-[#13203B]/35"
                    )}
                  >
                    <span className={cx("w-7 text-[0.68rem] font-bold tracking-[0.12em]", checked ? "text-[#C9A574]" : "text-[#7C5F3A]")}>{l.short}</span>
                    <span className="flex-1 text-sm font-semibold">{l.name}</span>
                    <span className={cx("text-[0.68rem]", checked ? "text-[#C8CFDA]" : "text-[#55606E]")}>{l.zones.length} spaces</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#55606E]">Choosing a level opens the model in section, with the levels above lifted away.</p>
          </div>
        )}

        <div className={levels.length ? "lg:col-span-5" : "lg:col-span-7"}>
          <div key={`${viewId}-${levelId}`} className="dv-swap">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">
              {view ? view.label : "Level"} {level ? `· ${level.name}` : ""}
            </p>
            <h4 className="dv-display mt-2 text-2xl text-[#13203B] sm:text-3xl">{view ? view.title || view.label : level ? level.name : project.title}</h4>
            {(view ? view.body : "") && <p className="mt-3 leading-relaxed text-[#2B3747]">{view.body}</p>}
            {!view && level && (
              <p className="mt-3 leading-relaxed text-[#2B3747]">{level.zones.map((z) => z.label).join(" · ")}</p>
            )}
            {view && view.facts.length > 0 && (
              <ul className="mt-4 space-y-2">
                {view.facts.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-[#2B3747]">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6F7A55]" />
                    {f}
                  </li>
                ))}
              </ul>
            )}
            {view && view.hotspots.length > 0 && (
              <div className="mt-6">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">Inspect details</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {view.hotspots.map((h) => {
                    const on = hotspotId === h.id;
                    const mat = project.materials.find((m) => m.id === h.material);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          if (photoAvailable) setMode("photo");
                          setHotspotId(on ? null : h.id);
                        }}
                        className={cx(
                          "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                          on ? "border-[#9E7B4F] bg-[#9E7B4F] text-[#13203B]" : "border-[#13203B]/15 text-[#13203B] hover:border-[#13203B]/40",
                          focus !== "all" && h.material !== focus && !on && "opacity-50"
                        )}
                      >
                        {mat && <span aria-hidden="true" className={cx("h-3 w-3 rounded-full", `dv-tex-${mat.texture}`)} style={{ backgroundColor: mat.tone }} />}
                        {h.name}
                      </button>
                    );
                  })}
                </div>
                <div aria-live="polite" className="mt-3 min-h-[4.5rem]">
                  {hotspot && (
                    <div className="dv-swap rounded-2xl border border-[#13203B]/10 bg-white p-4">
                      <p className="text-sm font-semibold text-[#13203B]">{hotspot.name}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#55606E]">{hotspot.text}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {hasModel ? (
          <div className="lg:col-span-4">
            <div className="dv-card rounded-2xl border border-[#13203B]/10 bg-white p-4">
              <KeyPlan project={project} levelId={levelId || levels[0].id} zoneIds={zoneIds} />
            </div>
            {project.liveUrl && <LiveLink project={project} className="mt-4 w-full" />}
          </div>
        ) : (
          <div className="lg:col-span-5">
            <div className="dv-card rounded-2xl border border-[#13203B]/10 bg-white p-6">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">In the live showcase</p>
              <ul className="mt-4 space-y-2.5">
                {project.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-[#2B3747]">
                    <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#9E7B4F]" />
                    {f}
                  </li>
                ))}
              </ul>
              {project.liveUrl && <LiveLink project={project} className="mt-6 w-full" />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Materials tab (synced with the material focus) ---------- */
function MaterialInspector({ project, focus, setFocus }) {
  const materials = project.materials;
  const pid = safeId(project.id);
  const ids = materials.map((m) => m.id);
  const current = materials.find((m) => m.id === focus);
  if (!materials.length) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div role="radiogroup" aria-label="Inspect a material" className="space-y-2">
        {materials.map((m, i) => {
          const checked = m.id === focus;
          return (
            <button
              key={m.id}
              id={`${pid}-mat-${m.id}`}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked || (!current && i === 0) ? 0 : -1}
              onClick={() => setFocus(m.id)}
              onKeyDown={(e) => rovingKey(e, ids, current ? focus : ids[0], setFocus, (id) => `${pid}-mat-${id}`)}
              className={cx(
                "flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition-[border-color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                checked ? "border-[#13203B] bg-white" : "border-[#13203B]/10 bg-white/50 hover:border-[#13203B]/30"
              )}
            >
              <span className={cx("h-11 w-11 shrink-0 rounded-xl ring-1 ring-black/5", `dv-tex-${m.texture}`)} style={{ backgroundColor: m.tone }} aria-hidden="true" />
              <span>
                <span className="block text-sm font-semibold text-[#13203B]">{m.name}</span>
                <span className="block text-xs text-[#55606E]">{m.where}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="overflow-hidden rounded-2xl border border-[#13203B]/10 bg-white">
        {current ? (
          <>
            <div key={current.id} className={cx("relative h-40 sm:h-44", `dv-tex-${current.texture}`)} style={{ backgroundColor: current.tone, transition: `background-color .6s ${EASE}` }}>
              <span className="absolute bottom-3 left-4 rounded-full bg-[#F7F5F0]/90 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#13203B]">{current.name}</span>
            </div>
            <div className="p-5">
              <p className="text-sm leading-relaxed text-[#2B3747]">{current.note}</p>
              <dl className="mt-4 text-xs">
                <dt className="font-semibold uppercase tracking-[0.16em] text-[#7C5F3A]">Used in</dt>
                <dd className="mt-1 text-[#55606E]">{current.where}</dd>
              </dl>
              <button type="button" onClick={() => setFocus("all")} className="mt-4 text-xs font-semibold text-[#13203B] underline decoration-[#9E7B4F] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]">
                Show all finishes
              </button>
            </div>
          </>
        ) : (
          <div className="flex h-full min-h-[14rem] flex-col justify-between p-5">
            <div className="flex h-24 overflow-hidden rounded-xl">
              {materials.map((m) => (
                <span key={m.id} className={cx("flex-1", `dv-tex-${m.texture}`)} style={{ backgroundColor: m.tone }} aria-hidden="true" />
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#55606E]">
              Choose a material to highlight where it is used across the renders and the building model.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Case study (driven by the active project) ---------- */
function CaseStudy({ project: raw }) {
  const project = useMemo(() => normalizeProject(raw), [raw]);
  const pid = safeId(project.id);
  const { openProject } = useProjects();
  const [focus, setFocus] = useState("all");
  const tabs = useMemo(() => {
    const t = [{ id: "overview", label: "Overview" }];
    if (project.materials.length) t.push({ id: "materials", label: "Materials" });
    t.push({ id: "delivery", label: "Deliverables & stack" });
    return t;
  }, [project]);
  const [tab, setTab] = useState("overview");
  const tabIds = tabs.map((t) => t.id);
  const tabDomId = (id) => `${pid}-tab-${id}`;

  return (
    <article id={project.id} aria-labelledby="experience-title" className="dv-swap mt-5 scroll-mt-24">
      {/* Header */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            {project.categories.map((c) => (
              <span key={c} className="rounded-full border border-[#13203B]/12 px-3 py-1 text-xs font-medium text-[#55606E]">
                {c}
              </span>
            ))}
          </div>
          <h3 id="experience-title" tabIndex={-1} className="dv-display mt-5 text-4xl text-[#13203B] focus:outline-none sm:text-5xl lg:text-6xl">
            {project.title}
          </h3>
          <p className="mt-3 text-lg text-[#7C5F3A]">{project.tagline}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LiveLink project={project} />
            {project.showcase && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#55606E]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#6F8F5A] shadow-[0_0_0_3px_rgba(111,143,90,.18)]" />
                Live on GitHub Pages · {project.showcase.label}
              </span>
            )}
          </div>
        </div>
        <div className="lg:col-span-5">
          {project.specs.length > 0 && (
            <dl className="grid grid-cols-3 divide-x divide-[#13203B]/10 rounded-2xl border border-[#13203B]/10 bg-white/70">
              {project.specs.map((s) => (
                <div key={s.label} className="p-4">
                  <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">{s.label}</dt>
                  <dd className="mt-2">
                    <span className="dv-display text-2xl text-[#13203B]">{s.value}</span> <span className="text-xs text-[#55606E]">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-sm text-[#55606E]">
            {project.location}
            {project.client.name ? " · " : ""}
            {project.client.name && <strong className="font-semibold text-[#13203B]">{project.client.name}</strong>}
            {!project.client.name && project.presenter ? ` · ${project.presenter}` : ""}
          </p>
        </div>
      </div>

      {PROJECTS.length > 1 && (
        <div role="group" aria-label="Switch showcase" className="mt-8 flex flex-wrap gap-2 border-t border-[#9E7B4F]/25 pt-6">
          {PROJECTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === project.id}
              onClick={() => openProject(p.id, { scroll: false })}
              className={cx(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                p.id === project.id ? "border-[#13203B] bg-[#13203B] text-[#F7F5F0]" : "border-[#13203B]/15 text-[#13203B] hover:border-[#13203B]/40"
              )}
            >
              {p.title}
            </button>
          ))}
        </div>
      )}

      <DeviroErrorBoundary inline label="The building experience" key={project.id}>
        <BuildingExperience project={project} focus={focus} setFocus={setFocus} />
      </DeviroErrorBoundary>

      {/* Lower tabs */}
      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>Case study</Eyebrow>
          <p className="dv-display mt-4 text-2xl leading-snug text-[#13203B]">{project.tagline}</p>
          <div className="mt-6 rounded-2xl bg-[#13203B] p-5 text-[#F7F5F0]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#C9A574]">{project.client.name ? "Developer" : "Showcase"}</p>
            <p className="dv-display mt-2 text-2xl">{project.client.name || "Deviro"}</p>
            <p className="mt-1 text-xs text-[#C8CFDA]">{project.client.name ? project.client.role : project.presenter || "Digital experience by Deviro"}</p>
            {project.liveUrl && <LiveLink project={project} variant="light" className="mt-5 w-full" />}
          </div>
        </div>
        <div className="lg:col-span-8">
          <div role="tablist" aria-label={`${project.title} case study`} className="flex gap-1 overflow-x-auto border-b border-[#13203B]/10">
            {tabs.map((t) => {
              const selected = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={tabDomId(t.id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${pid}-panel-${t.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => rovingKey(e, tabIds, tab, setTab, tabDomId)}
                  className={cx(
                    "relative shrink-0 px-4 pb-3 pt-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                    selected ? "text-[#13203B]" : "text-[#55606E] hover:text-[#13203B]"
                  )}
                >
                  {t.label}
                  <span aria-hidden="true" className={cx("absolute inset-x-3 -bottom-px h-[2px] bg-[#9E7B4F] transition-transform duration-500", selected ? "scale-x-100" : "scale-x-0")} />
                </button>
              );
            })}
          </div>
          <div className="pt-7">
            {tab === "overview" && (
              <div role="tabpanel" id={`${pid}-panel-overview`} aria-labelledby={tabDomId("overview")} tabIndex={0} className="focus-visible:outline-none">
                <p className="text-base leading-relaxed text-[#2B3747]">{project.summary}</p>
                {project.features.length > 0 && (
                  <>
                    <p className="mt-8 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">What the live showcase does</p>
                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {project.features.map((f) => (
                        <li key={f} className="flex items-start gap-3 text-sm text-[#2B3747]">
                          <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#9E7B4F]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {project.figuresNote && <p className="mt-6 text-xs leading-relaxed text-[#55606E]">{project.figuresNote}</p>}
                {project.levels.length > 0 && (
                  <dl className="mt-8 grid gap-4 sm:grid-cols-3">
                    {project.levels.map((l) => (
                      <div key={l.id} className="rounded-2xl border border-[#13203B]/10 bg-white/60 p-4">
                        <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">
                          {l.short} · {l.name}
                        </dt>
                        <dd className="mt-2 text-sm leading-relaxed text-[#2B3747]">{l.zones.map((z) => z.label).join(", ")}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
            {tab === "materials" && (
              <div role="tabpanel" id={`${pid}-panel-materials`} aria-labelledby={tabDomId("materials")} tabIndex={0} className="focus-visible:outline-none">
                <MaterialInspector project={project} focus={focus} setFocus={setFocus} />
              </div>
            )}
            {tab === "delivery" && (
              <div role="tabpanel" id={`${pid}-panel-delivery`} aria-labelledby={tabDomId("delivery")} tabIndex={0} className="grid gap-8 focus-visible:outline-none sm:grid-cols-2">
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">Deliverables</p>
                  <ul className="mt-4 space-y-3">
                    {project.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-3 text-sm text-[#2B3747]">
                        <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-[#6F7A55]" aria-hidden="true">
                          <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">Technology</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.stack.map((s) => (
                      <li key={s} className="rounded-lg border border-[#13203B]/12 bg-white px-3 py-1.5 font-mono text-xs text-[#13203B]">
                        {s}
                      </li>
                    ))}
                  </ul>
                  {project.client.name && (
                    <p className="mt-6 text-sm leading-relaxed text-[#55606E]">
                      Developed by <strong className="font-semibold text-[#13203B]">{project.client.name}</strong>. Digital experience by Deviro.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------------------------------------------------
 * 10. SHOWCASE HUB (live links + in-page preview)
 * ------------------------------------------------------------------------- */
function ProjectCard({ project, index }) {
  const { activeId, openProject } = useProjects();
  const active = activeId === project.id;
  const cardId = `card-${safeId(project.id)}`;
  const specs = (project.specs || []).slice(0, 2);
  return (
    <Reveal delay={index * 90} as="li" className="list-none">
      <article
        aria-labelledby={cardId}
        className={cx(
          "dv-card group flex h-full flex-col overflow-hidden rounded-[24px] border bg-white transition-[border-color,transform] duration-500 hover:-translate-y-1",
          active ? "border-[#9E7B4F]/70" : "border-[#13203B]/10"
        )}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#13203B]">
          <SafeImage
            src={project.cover}
            alt=""
            className="h-full w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
            imgStyle={{ objectPosition: project.coverPosition || "50% 50%" }}
            fallback={<VillaArt mood="day" />}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B1426]/70 via-transparent to-[#0B1426]/20" />
          <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1426]/75 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white ring-1 ring-white/15 backdrop-blur-md">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#8FCB7A]" />
              Live
            </span>
            {active && (
              <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#13203B]">Previewing</span>
            )}
          </div>
          <p className="absolute bottom-4 left-5 right-5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#E7D3B0]">
            {project.showcase ? project.showcase.label : project.categories[0]}
          </p>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">
            {project.categories[0]} · {project.location}
          </p>
          <h3 id={cardId} className="dv-display mt-2 text-[1.75rem] leading-tight text-[#13203B]">
            {project.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#55606E]">{project.tagline}</p>
          {specs.length > 0 && (
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#9E7B4F]/25 pt-4">
              {specs.map((s) => (
                <div key={s.label}>
                  <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">{s.label}</dt>
                  <dd className="mt-1 text-[#13203B]">
                    <span className="dv-display text-xl">{s.value}</span> <span className="text-xs text-[#55606E]">{s.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {project.features && project.features.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Showcase features">
              {project.features.slice(0, 3).map((f) => (
                <li key={f} className="rounded-full bg-[#F7F5F0] px-2.5 py-1 text-[0.7rem] font-medium text-[#2B3747]">
                  {f}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            <LiveLink project={project} className="flex-1 !px-4" label="Open live" />
            <a
              href={`#${project.id}`}
              aria-current={active ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                openProject(project.id);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#13203B]/20 px-4 py-3 text-sm font-semibold text-[#13203B] transition-colors hover:border-[#9E7B4F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]"
            >
              Preview here
              <span className="sr-only">: {project.title}</span>
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function ComingSoonCard({ index }) {
  return (
    <Reveal delay={index * 80} as="li" className="list-none">
      <div className="relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[24px] border border-dashed border-[#13203B]/20 bg-white p-6">
        <span className="self-start rounded-full border border-[#13203B]/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">In development</span>
        <div>
          <p className="dv-display text-2xl text-[#13203B]">Next showcase</p>
          <p className="mt-2 text-sm leading-relaxed text-[#55606E]">New developments are in progress.</p>
        </div>
      </div>
    </Reveal>
  );
}

function WorkIndex({ projects }) {
  const sectors = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => (p.categories || [])[0]).filter(Boolean)))], [projects]);
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? projects : projects.filter((p) => (p.categories || [])[0] === filter);
  const slots = Math.max(0, UPCOMING_SLOTS);
  return (
    <div className="mt-12">
      {sectors.length > 2 && (
        <div role="group" aria-label="Filter showcases by sector" className="flex flex-wrap gap-2">
          {sectors.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cx(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                filter === c ? `border-transparent ${BRONZE_BG} text-white` : "border-[#13203B]/15 text-[#13203B] hover:border-[#13203B]/40"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{`${visible.length} showcase${visible.length === 1 ? "" : "s"} shown`}</p>
      <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
        {Array.from({ length: slots }).map((_, i) => (
          <ComingSoonCard key={`soon-${i}`} index={visible.length + i} />
        ))}
      </ul>
    </div>
  );
}

function Work() {
  const { activeId } = useProjects();
  const active = PROJECTS.find((p) => p.id === activeId) || PROJECTS[0];
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 bg-[#F7F5F0] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div id="work-title">
            <SectionHeading
              eyebrow="Live showcases"
              title={
                <>
                  {PROJECTS.length === 3 ? "Three" : PROJECTS.length} developments, <em className="italic text-[#9E7B4F]">live</em> on the web.
                </>
              }
            />
          </div>
          <Reveal delay={200} className="max-w-sm text-sm leading-relaxed text-[#55606E]">
            Each showcase is its own website that buyers, tenants and investors open on any device, with no app to install. Open the live
            version in a new tab, or preview it here.
          </Reveal>
        </div>
        <WorkIndex projects={PROJECTS} />
        <p className="mt-8 text-sm text-[#55606E]">
          More showcases are in development.{" "}
          <a href="#contact" className="font-semibold text-[#13203B] underline decoration-[#9E7B4F] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]">
            Talk to Deviro about yours
          </a>
        </p>

        <div id="experience" className="mt-24 scroll-mt-24 border-t border-[#9E7B4F]/30 pt-14">
          <Eyebrow>Preview</Eyebrow>
          {active && <CaseStudy key={active.id} project={active} />}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * 11. CAPABILITIES
 * ------------------------------------------------------------------------- */
function Capabilities() {
  const [active, setActive] = useState(CAPABILITIES[0].id);
  const cap = CAPABILITIES.find((c) => c.id === active);
  const ids = CAPABILITIES.map((c) => c.id);
  const domId = (id) => `cap-tab-${id}`;

  return (
    <section id="capabilities" aria-labelledby="cap-heading" className="relative scroll-mt-20 overflow-hidden bg-[#13203B] py-24 text-[#F7F5F0] sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#8FB3AC]/10 blur-3xl" data-parallax="0.06" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div id="cap-heading">
          <SectionHeading
            light
            eyebrow="Capabilities"
            title="Engineering for the way property is sold today."
            intro="From the first render to the final inquiry, Deviro builds the digital layer of a development: showcases, visualization and the software behind them."
          />
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <div role="tablist" aria-label="Capabilities" aria-orientation="vertical" className="space-y-2 lg:col-span-5">
            {CAPABILITIES.map((c, i) => {
              const selected = c.id === active;
              return (
                <Reveal key={c.id} delay={i * 70}>
                  <button
                    id={domId(c.id)}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="cap-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(c.id)}
                    onKeyDown={(e) => rovingKey(e, ids, active, setActive, domId)}
                    className={cx(
                      "group flex w-full items-start gap-5 rounded-2xl border p-5 text-left transition-[background-color,border-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]",
                      selected ? "border-[#C9A574]/50 bg-white/[.06]" : "border-white/10 hover:border-white/25"
                    )}
                  >
                    <span className={cx("dv-display text-lg", selected ? "text-[#C9A574]" : "text-[#8C97A8]")}>{c.index}</span>
                    <span>
                      <span className="block text-lg font-semibold">{c.title}</span>
                      <span className="mt-1 block text-sm text-[#AEB7C4]">{c.short}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div
              id="cap-panel"
              role="tabpanel"
              aria-labelledby={domId(cap.id)}
              tabIndex={0}
              className="h-full rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.02] p-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] sm:p-10"
            >
              <div key={cap.id} className="dv-reveal is-in">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#C9A574]">{cap.index} / Capability</p>
                <h3 className="dv-display mt-4 text-3xl sm:text-4xl">{cap.title}</h3>
                <p className="mt-5 max-w-xl leading-relaxed text-[#D5DAE2]">{cap.detail}</p>
                <div className="mt-9 grid gap-8 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8FB3AC]">Deliverables for developers</p>
                    <ul className="mt-4 space-y-3">
                      {cap.deliverables.map((d) => (
                        <li key={d} className="flex items-center gap-3 text-sm">
                          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C9A574]" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8FB3AC]">Tech stack</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {cap.stack.map((s) => (
                        <li key={s} className="rounded-lg border border-white/15 px-3 py-1.5 font-mono text-xs text-[#E7EAF0]">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * 12. STUDIO: technology & market advantage, workflow, studio & group
 * ------------------------------------------------------------------------- */
const ADVANTAGES = [
  {
    title: "Before construction",
    text: "Off-plan homes become explorable long before the first slab is poured, so buyers and investors can commit with confidence.",
    icon: "M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5",
  },
  {
    title: "Any device, zero downloads",
    text: "Showcases run in the browser on phones, tablets, laptops and sales-office screens. No app and no plug-in.",
    icon: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM10 18h4",
  },
  {
    title: "Built for the Cyprus market",
    text: "Made for developers and architects in Paphos, Limassol and across the island, presenting to local and international buyers.",
    icon: "M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  },
  {
    title: "One persuasive sales link",
    text: "A single custom-branded link for investor pitches, sales offices, brokers and remote buyers.",
    icon: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  },
];

const WORKFLOW = [
  {
    step: "01",
    title: "Architectural Input",
    text: "We ingest CAD drawings, BIM models, floor plans, and material moodboards.",
    deliverables: ["CAD drawings", "BIM models", "Floor plans", "Material moodboards"],
    label: "You provide",
  },
  {
    step: "02",
    title: "Interactive 3D & Spatial Build",
    text: "We craft realistic architectural lighting, material configurators, and level-by-level floor exploration.",
    deliverables: ["Architectural lighting", "Material configurator", "Level-by-level exploration", "Render & model views"],
    label: "We build",
  },
  {
    step: "03",
    title: "Live Sales Experience",
    text: "Deployed as a fast, custom-branded interactive showcase ready for investor pitches, sales offices, and buyer links.",
    deliverables: ["Custom-branded showcase", "Investor pitch-ready", "Sales-office screens", "Shareable buyer links"],
    label: "You receive",
  },
];

function Studio() {
  const f = STUDIO.founder;
  const { openProject } = useProjects();
  const groupProject = PROJECTS.find((p) => p.client && /ABH/i.test(p.client.name)) || PROJECTS[0];

  return (
    <section id="studio" aria-labelledby="studio-heading" className="scroll-mt-20 bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Technology & Cyprus market advantage */}
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-[#13203B] px-6 py-12 text-white shadow-[0_50px_100px_-50px_rgba(19,32,59,.8)] sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(201,165,116,.18),transparent_65%)]" />
              <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:calc(100%/12)_100%]" />
            </div>
            <div className="relative grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Eyebrow light>Technology & market advantage</Eyebrow>
                <h2 id="studio-heading" className="dv-display mt-5 text-4xl leading-[1.06] sm:text-5xl">
                  Among the first studios in Cyprus to bring <em className="italic text-[#D2B07C]">off-plan</em> homes to life.
                </h2>
                <p className="mt-6 leading-relaxed text-[#C3CBD8]">
                  Deviro brings off-plan real estate developments to life through interactive, browser-based 3D and spatial experiences
                  before construction even begins. Property developers, architects and off-plan buyers get a persuasive sales tool that
                  works on any device, with zero app downloads.
                </p>
                <ul className="mt-8 flex flex-wrap gap-2" aria-label="Markets">
                  {["Paphos", "Limassol", "Across Cyprus"].map((c) => (
                    <li key={c} className="rounded-full border border-[#C9A574]/40 px-3.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-[#E7D3B0]">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {ADVANTAGES.map((a, i) => (
                  <Reveal as="li" key={a.title} delay={i * 80} className="rounded-2xl border border-white/10 bg-white/[.04] p-6 transition-colors duration-300 hover:border-[#C9A574]/40 hover:bg-white/[.06]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A574]/40 text-[#D2B07C]">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                        <path d={a.icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <p className="mt-5 text-lg font-semibold">{a.title}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[#AEB8C7]">{a.text}</p>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        {/* 3-step studio workflow & deliverables */}
        <div className="mt-24 sm:mt-32">
          <SectionHeading
            eyebrow="Studio workflow & deliverables"
            title={
              <>
                From drawings to a <em className="italic text-[#9E7B4F]">live sales experience</em>.
              </>
            }
            intro="A clear three-step process, built around the material your architects and sales team already have."
          />
          <ol className="relative mt-14 grid gap-6 lg:grid-cols-3">
            <span aria-hidden="true" className="absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-transparent via-[#9E7B4F]/60 to-transparent lg:block" />
            {WORKFLOW.map((w, i) => (
              <Reveal as="li" key={w.step} delay={i * 110} className="dv-card relative flex flex-col rounded-[24px] border border-[#13203B]/10 bg-white p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="dv-display text-5xl text-[#9E7B4F]">{w.step}</span>
                  <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">{w.label}</span>
                </div>
                <h3 className="dv-display mt-8 text-2xl text-[#13203B]">{w.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#55606E]">{w.text}</p>
                <ul className="mt-6 space-y-2.5 border-t border-[#9E7B4F]/25 pt-5">
                  {w.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-3 text-sm text-[#2B3747]">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#9E7B4F]" />
                      {d}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Studio lead & group */}
        <div className="mt-24 grid gap-6 lg:grid-cols-12">
          <Reveal className="dv-card flex flex-col gap-7 rounded-[24px] border border-[#13203B]/10 bg-[#F7F5F0] p-7 sm:flex-row sm:p-9 lg:col-span-7">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#13203B]">
              <SafeImage
                src={f.portrait}
                alt={`${f.name}, ${f.role}`}
                className="h-full w-full"
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1D2E52] to-[#13203B]">
                    <DeviroMark className="h-14 w-14" onDark />
                  </div>
                }
              />
            </div>
            <div>
              <Eyebrow>Studio lead</Eyebrow>
              <p className="dv-display mt-3 text-3xl text-[#13203B]">{f.name}</p>
              <p className="mt-1 text-sm font-medium text-[#7C5F3A]">{f.role}</p>
              {f.bio.map((p, i) => (
                <p key={i} className="mt-4 text-sm leading-relaxed text-[#2B3747]">
                  {p}
                </p>
              ))}
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technology">
                {[...f.building, "GSAP", "WebGL"].map((s) => (
                  <li key={s} className="rounded-lg border border-[#13203B]/12 bg-white px-3 py-1.5 font-mono text-xs text-[#13203B]">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100} className="relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-[#13203B] p-7 text-white sm:p-9 lg:col-span-5">
            <div aria-hidden="true" className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(201,165,116,.22),transparent_65%)]" />
            <div className="relative">
              <Eyebrow light>An ABH Group company</Eyebrow>
              <p className="dv-display mt-4 text-3xl">Backed by a developer.</p>
              <p className="mt-4 text-sm leading-relaxed text-[#C3CBD8]">
                Deviro is the technology and interactive-showcase studio of ABH Group. We build for the group's own developments, such
                as Villa Elaia and Kato Studio & Loft, and for developers and architects across Cyprus.
              </p>
            </div>
            <div className="relative mt-8">
              <Button
                href={`#${groupProject.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  openProject(groupProject.id);
                }}
              >
                Explore {groupProject.title}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * 13. CONTACT
 * ------------------------------------------------------------------------- */
const PROJECT_TYPES = ["Interactive showcase", "Investment / leasing brief", "3D / visualization", "Project or developer website", "Not sure yet"];

/**
 * Privacy notice for the enquiry form (GDPR (EU) 2016/679 + Cyprus Law 125(I)/2018).
 * Plain-language and editable. Review the retention period with your adviser.
 */
const PRIVACY = {
  updated: "18 December 2026",
  controller: "Deviro, an ABH Group company, Paphos, Cyprus",
  retention: "Enquiries that don't lead to a project are deleted within 12 months.",
  authority: { name: "Office of the Commissioner for Personal Data Protection (Cyprus)", url: "https://www.dataprotection.gov.cy" },
  items: [
    { title: "What we collect", text: "Only what you choose to send: your name, company, email address and the project details in your message." },
    { title: "Why, and on what basis", text: "To reply to your enquiry and take the steps you ask for before any agreement (GDPR Art. 6(1)(b)). We don't add you to marketing lists." },
    { title: "How it's sent", text: "This site has no database, cookies, analytics or tracking. The form only opens your own email app, and nothing is sent until you press send there. Our mailbox is hosted by Google (Gmail)." },
    { title: "Hosting", text: "The site is hosted on GitHub Pages. GitHub may log technical data, such as IP addresses, for security. Fonts and images are served from this site, not third parties." },
    { title: "How long we keep it", text: "Only as long as needed to handle your enquiry and any resulting project." },
    { title: "Your rights", text: "You can ask to access, correct or erase your data, restrict or object to its use, or receive a copy. Email us and we'll respond within one month." },
  ],
};

function Contact() {
  const [copied, setCopied] = useState(null);
  const [form, setForm] = useState({ name: "", company: "", type: PROJECT_TYPES[0], message: "" });
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const consentRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => timer.current && clearTimeout(timer.current), []);

  const onCopy = useCallback(async () => {
    const ok = await copyText(STUDIO.email);
    setCopied(ok ? "ok" : "fail");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2600);
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const mailto = useMemo(() => {
    const subject = `Project inquiry: ${form.type}${form.company ? ` (${form.company})` : ""}`;
    const body = [
      `Name: ${form.name || "-"}`,
      `Company: ${form.company || "-"}`,
      `Project type: ${form.type}`,
      "",
      form.message || "",
      "",
      "Privacy notice read and accepted on the Deviro website.",
    ].join("\n");
    return `mailto:${STUDIO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [form]);

  const inputCls =
    "mt-2 w-full rounded-xl border border-white/15 bg-white/[.04] px-4 py-3 text-sm text-[#F7F5F0] placeholder:text-[#8C97A8] transition-colors focus:border-[#C9A574] focus:outline-none focus:ring-2 focus:ring-[#C9A574]/40";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative scroll-mt-20 overflow-hidden bg-[#101A31] py-24 text-[#F7F5F0] sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-32 h-[36rem] w-[36rem] rounded-full bg-[#9E7B4F]/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div id="contact-heading">
            <SectionHeading
              light
              eyebrow="Start a project"
              title="Let's build the showcase your project deserves."
              intro="Share a few details about your development. You'll get a reply from Abdulla directly, usually within one to two working days."
            />
          </div>
          <Reveal delay={200} className="mt-10">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8FB3AC]">Email</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${STUDIO.email}`}
                className="dv-display text-2xl text-[#F7F5F0] underline decoration-[#C9A574]/50 underline-offset-[6px] transition-colors hover:decoration-[#C9A574] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] sm:text-3xl"
              >
                {STUDIO.email}
              </a>
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                  {copied === "ok" ? (
                    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <>
                      <rect x="5" y="5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M3 10.5V4a1 1 0 0 1 1-1h6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </>
                  )}
                </svg>
                {copied === "ok" ? "Copied" : "Copy email"}
              </button>
            </div>
            <p className="mt-3 min-h-[1.25rem] text-xs text-[#AEB7C4]" role="status" aria-live="polite">
              {copied === "ok" && "Email address copied to clipboard."}
              {copied === "fail" && "Couldn't copy automatically. Please select the address above."}
            </p>
            <dl className="mt-8 space-y-4 text-sm">
              <div>
                <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8FB3AC]">Studio</dt>
                <dd className="mt-1 text-[#D5DAE2]">{STUDIO.location}</dd>
              </div>
              <div>
                <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#8FB3AC]">Languages</dt>
                <dd className="mt-1 text-[#D5DAE2]">Arabic · English · German · Greek (learning)</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={120}>
            <form
              className="rounded-[28px] border border-white/10 bg-white/[.04] p-6 sm:p-10"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (!consent) {
                  setConsentError(true);
                  focusEl(consentRef.current);
                  return;
                }
                safely(() => {
                  window.location.href = mailto;
                });
              }}
              aria-describedby="form-note"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Your name
                  <input className={inputCls} type="text" name="name" autoComplete="name" value={form.name} onChange={set("name")} placeholder="Full name" />
                </label>
                <label className="block text-sm font-medium">
                  Company
                  <input className={inputCls} type="text" name="company" autoComplete="organization" value={form.company} onChange={set("company")} placeholder="Developer, group or firm" />
                </label>
              </div>
              <fieldset className="mt-6">
                <legend className="text-sm font-medium">What are you planning?</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((t) => (
                    <label
                      key={t}
                      className={cx(
                        "cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#C9A574]",
                        form.type === t ? "border-[#C9A574] bg-[#C9A574] text-[#13203B]" : "border-white/20 text-[#E7EAF0] hover:border-white/40"
                      )}
                    >
                      <input type="radio" name="type" value={t} checked={form.type === t} onChange={set("type")} className="sr-only" />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="mt-6 block text-sm font-medium">
                About the project
                <textarea
                  className={cx(inputCls, "min-h-[140px] resize-y")}
                  name="message"
                  value={form.message}
                  onChange={set("message")}
                  placeholder="Location, size, stage, launch date, what buyers need to see…"
                />
              </label>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.03] p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#E7EAF0]">
                  <input
                    ref={consentRef}
                    type="checkbox"
                    name="privacy"
                    required
                    aria-required="true"
                    aria-invalid={consentError && !consent ? "true" : undefined}
                    aria-describedby="consent-error"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (e.target.checked) setConsentError(false);
                    }}
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#9E7B4F]"
                  />
                  <span>
                    I've read the{" "}
                    <a href="#privacy" className="font-semibold text-[#E7D3B0] underline decoration-[#C9A574]/60 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
                      privacy notice
                    </a>{" "}
                    and agree that Deviro may use these details to reply to my enquiry.
                  </span>
                </label>
                <p id="consent-error" role="alert" className="mt-2 min-h-[1rem] text-xs font-semibold text-[#F0B4A4]">
                  {consentError && !consent ? "Please tick the box to confirm you've read the privacy notice." : ""}
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p id="form-note" className="max-w-xs text-xs leading-relaxed text-[#AEB7C4]">
                  Opens your email app with this message ready to send. Nothing is stored or sent by this site.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A574] px-7 py-3.5 text-sm font-semibold text-[#13203B] transition-colors hover:bg-[#DCC6A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F5F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101A31]"
                >
                  Compose inquiry
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>

      <div id="privacy" className="relative mx-auto mt-20 max-w-7xl scroll-mt-24 px-5 sm:px-8">
        <div className="rounded-[28px] border border-[#9E7B4F]/35 bg-[#0B1426]/60 p-6 sm:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow light>Privacy notice</Eyebrow>
              <h3 className="dv-display mt-4 text-3xl text-white">Your enquiry and your data</h3>
            </div>
            <p className="text-xs text-[#AEB8C7]">GDPR (EU) 2016/679 · Cyprus Law 125(I)/2018 · Updated {PRIVACY.updated}</p>
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#C3CBD8]">
            Data controller: {PRIVACY.controller}. Contact:{" "}
            <a href={`mailto:${STUDIO.email}`} className="text-[#E7D3B0] underline decoration-[#C9A574]/60 underline-offset-4 hover:text-white">
              {STUDIO.email}
            </a>
            .
          </p>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRIVACY.items.map((it) => (
              <div key={it.title} className="border-t border-white/10 pt-4">
                <dt className="text-sm font-semibold text-white">{it.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-[#AEB8C7]">
                  {it.text}
                  {it.title === "How long we keep it" ? ` ${PRIVACY.retention}` : ""}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 border-t border-white/10 pt-5 text-sm leading-relaxed text-[#AEB8C7]">
            If you think we've mishandled your data, you can complain to the{" "}
            <a href={PRIVACY.authority.url} target="_blank" rel="noopener noreferrer" className="text-[#E7D3B0] underline decoration-[#C9A574]/60 underline-offset-4 hover:text-white">
              {PRIVACY.authority.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . The live showcases open as separate websites in a new tab, and their own enquiry forms are handled there.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * 14. FOOTER
 * ------------------------------------------------------------------------- */
function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="dv-footer bg-[#0B1426] text-[#AEB8C7]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          <DeviroLogo onDark large />
          <p className="mt-6 max-w-md text-sm leading-relaxed">
            Interactive architecture for off-plan real estate: browser-based showcases, visualization and sales websites for developers and
            architects across Cyprus.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-6">
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm md:justify-end">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <a href="#privacy" className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
                Privacy
              </a>
            </li>
            <li>
              <a href={`mailto:${STUDIO.email}`} className="text-[#D2B07C] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574]">
                {STUDIO.email}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-[#9E7B4F]/30">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs sm:px-8 md:flex-row md:justify-between">
          <p>
            © {year} Deviro · {STUDIO.location} · {STUDIO.group}
          </p>
          <p>No cookies, analytics or tracking.</p>
        </div>
      </div>
    </footer>
  );
}

/* ----------------------------------------------------------------------------
 * 15. APP
 * ------------------------------------------------------------------------- */
const projectIdFromHash = () => {
  if (typeof window === "undefined") return null;
  let h = "";
  try {
    h = decodeURIComponent(window.location.hash.slice(1));
  } catch (_) {
    h = window.location.hash.slice(1);
  }
  return PROJECTS.some((p) => p.id === h) ? h : null;
};

function DeviroSite() {
  // Reveal animations only hide content when IntersectionObserver is present.
  useState(() => {
    if (HAS_WINDOW && canObserve()) safely(() => document.documentElement.classList.add("dv-io"));
    return null;
  });
  const reduced = usePrefersReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const sectionIds = useMemo(() => NAV.map((n) => n.id), []);
  const active = useActiveSection(sectionIds);
  const featured = PROJECTS.find((p) => p.featured) || PROJECTS[0];

  /* Active project: drives the case study + building experience. */
  const [activeId, setActiveId] = useState(() => projectIdFromHash() || featured.id);
  const [scrollRequest, setScrollRequest] = useState(0);

  const openProject = useCallback((id, opts = {}) => {
    if (!PROJECTS.some((p) => p.id === id)) return;
    setActiveId(id);
    if (opts.scroll !== false) setScrollRequest((n) => n + 1);
    setUrlHash(id); // may be refused on file:// or in previews; that's fine
  }, []);

  // After the project renders, bring the building experience into view and
  // move focus to its heading so keyboard and screen-reader users land there.
  useEffect(() => {
    if (!scrollRequest) return undefined;
    const id = raf(() => {
      const target = document.getElementById("experience");
      if (target) {
        try {
          target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        } catch (_) {
          safely(() => target.scrollIntoView(true));
        }
      }
      focusEl(document.getElementById("experience-title"), { preventScroll: true });
    });
    return () => caf(id);
  }, [scrollRequest, reduced]);

  // Deep links: #villa-elaia (or any project id) opens that project.
  useEffect(() => {
    const onHash = () => {
      const id = projectIdFromHash();
      if (id) openProject(id);
    };
    safely(() => window.addEventListener("hashchange", onHash));
    return () => safely(() => window.removeEventListener("hashchange", onHash));
  }, [openProject]);

  const ctx = useMemo(() => ({ activeId, openProject }), [activeId, openProject]);

  const onScrolled = useCallback((y) => {
    const next = y > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  }, []);
  useScrollEngine(reduced, onScrolled);

  return (
    <ProjectContext.Provider value={ctx}>
    <div className="dv-root dv-fullheight bg-[#F7F5F0] text-[#13203B] antialiased selection:bg-[#9E7B4F]/30">
      <GlobalStyles />
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-[#13203B] px-5 py-3 text-sm font-semibold text-[#F7F5F0] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header active={active} scrolled={scrolled} />
      <main id="main">
        <Hero project={featured} />
        <Work />
        <Capabilities />
        <Studio />
        <Contact />
      </main>
      <Footer />
    </div>
    </ProjectContext.Provider>
  );
}

/** Default export: the site wrapped in a page-level error boundary. */
export default function DeviroApp() {
  return (
    <DeviroErrorBoundary>
      <DeviroSite />
    </DeviroErrorBoundary>
  );
}

export { DeviroSite, DeviroErrorBoundary };
