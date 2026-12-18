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
    portrait: "img/studio/abdulla-abu-hani.jpg",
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
/** Project image path. The single-file export embeds images in globalThis.__DV_IMG. */
const IMG = (slug, file) => {
  const key = `${slug}/${file}`;
  const embedded = typeof globalThis !== "undefined" && globalThis.__DV_IMG ? globalThis.__DV_IMG[key] : null;
  return embedded || `img/projects/${key}`;
};
const IMG_VE = (file) => IMG("villa-elaia", file);
const IMG_HUB = (file) => IMG("kato-business-hub", file);
const IMG_LOFT = (file) => IMG("kato-studio-loft", file);

const PROJECTS = [
  {
    id: "villa-elaia",
    featured: true,
    title: "Villa Elaia",
    location: "Cyprus",
    year: "2025",
    status: "Flagship case study",
    categories: ["Residential", "Interactive showcase", "Visualization"],
    client: { name: "ABH Group", role: "Developer & development partner" },
    liveUrl: "https://abdulla-abuhani.github.io/Villa-Elaia/",
    tagline: "A Mediterranean residence presented as an explorable, inspectable experience.",
    summary:
      "Villa Elaia is a two-storey Mediterranean residence with a roof terrace, developed by ABH Group. Deviro built its digital showcase: interactive walkthroughs, a level-by-level building model and material inspection, so buyers can understand the home in detail before it is built.",
    cover: IMG_VE("03-pool.jpg"),
    images: {
      hero: IMG_VE("01-arrival.jpg"),
      interior: IMG_VE("02-living.jpg"),
      terrace: IMG_VE("03-pool.jpg"),
    },
    specs: [
      { label: "Plot", value: "450", unit: "m²" },
      { label: "Footprint", value: "250", unit: "m²" },
      { label: "Levels", value: "2", unit: "floors + roof terrace" },
    ],
    materials: [
      {
        id: "travertine",
        name: "Travertine",
        tone: "#E4D7C1",
        texture: "stone",
        where: "Terraces, pool surround, drive, interior floors",
        note: "Warm, sun-bleached limestone that runs from the living room straight out to the pool terrace and keeps outdoor surfaces calm and light.",
      },
      {
        id: "oak",
        name: "Oak",
        tone: "#B38D61",
        texture: "wood",
        where: "Slat cladding, joinery, bed wall, pergola",
        note: "Brushed oak brings warmth inside and out: vertical slats on the façade, full-height joinery and the roof pergola louvres.",
      },
      {
        id: "glass",
        name: "Glass",
        tone: "#C4D6D4",
        texture: "glass",
        where: "Sliding walls, balustrades, dressing room",
        note: "Black-framed full-height sliders and frameless balustrades open every main space to the light and the sea horizon.",
      },
    ],
    /** Site extents in plan units (1 unit = 0.1 m). 300 × 150 = 450 m² plot. */
    site: { w: 300, d: 150 },
    /** Optional landscape for the model, as [x, y] plan positions. */
    trees: [
      [8, 34],
      [8, 112],
      [150, 145],
      [226, 144],
      [294, 140],
    ],
    /**
     * Levels drive both the 3D model and the key plan.
     * Zone fields: x/y/w/h in plan units; facade = exterior wall finish;
     * floor = floor finish; kind = "pool" | "terrace" | "pergola" | "core".
     */
    levels: [
      {
        id: "ground",
        name: "Ground floor",
        short: "GF",
        zones: [
          { id: "living", label: "Living & dining", x: 20, y: 12.5, w: 110, h: 75, facade: "glass", floor: "travertine" },
          { id: "kitchen", label: "Kitchen", x: 130, y: 12.5, w: 90, h: 50, facade: "oak", floor: "travertine" },
          { id: "guest", label: "Guest suite", x: 130, y: 62.5, w: 90, h: 75, facade: "glass", floor: "oak" },
          { id: "entry", label: "Entry & stair", x: 20, y: 87.5, w: 110, h: 50, facade: "oak", floor: "travertine" },
          { id: "pool", label: "Pool terrace", x: 232, y: 18, w: 56, h: 114, kind: "pool" },
        ],
      },
      {
        id: "first",
        name: "First floor",
        short: "L1",
        zones: [
          { id: "master", label: "Primary suite", x: 20, y: 12.5, w: 100, h: 70, facade: "glass", floor: "oak" },
          { id: "bed2", label: "Bedroom 2", x: 120, y: 12.5, w: 100, h: 62.5, facade: "oak", floor: "oak" },
          { id: "bed3", label: "Bedroom 3", x: 120, y: 75, w: 100, h: 62.5, facade: "glass", floor: "oak" },
          { id: "study", label: "Stair & study", x: 20, y: 82.5, w: 100, h: 55, facade: "plaster", floor: "oak" },
        ],
      },
      {
        id: "roof",
        name: "Roof terrace",
        short: "RT",
        roof: true,
        zones: [
          { id: "terrace", label: "Roof terrace", x: 20, y: 12.5, w: 140, h: 125, kind: "terrace" },
          { id: "pergola", label: "Lounge pergola", x: 160, y: 12.5, w: 60, h: 70, kind: "pergola" },
          { id: "core", label: "Stair core", x: 160, y: 82.5, w: 60, h: 55, kind: "core", facade: "oak" },
        ],
      },
    ],
    /**
     * Views are the camera stops of the building experience. Each can carry a
     * rendered image (16:9) with hotspots positioned in % of that image, and
     * points at the level + zones it covers in the 3D model.
     */
    views: [
      {
        id: "overview",
        label: "Overview",
        level: null,
        zones: [],
        image: IMG_VE("01-arrival.jpg"),
        alt: "Villa Elaia at golden hour: two-storey white villa with oak slat cladding, glass balustrades and olive trees",
        cam: { s: 1, x: 0, y: 0 },
        title: "The arrival",
        body: "Two crisp plastered volumes, warmed by vertical oak cladding and opened up with full-height glass, sit among olive trees and dry-stone walls. A frameless glass balustrade marks the roof terrace above.",
        facts: ["2 floors + roof terrace", "Oak slat cladding and frameless glass", "Travertine drive and terraces"],
        hotspots: [
          { id: "roof-glass", x: 30, y: 21, material: "glass", name: "Frameless roof balustrade", text: "Clear glass at roof level keeps the silhouette clean and the panorama open." },
          { id: "cladding", x: 36, y: 38, material: "oak", name: "Vertical oak cladding", text: "Brushed oak battens break up the plastered volumes and warm the façade as the sun drops." },
          { id: "sliders", x: 28, y: 66, material: "glass", name: "Black-framed sliders", text: "Full-height sliding glass opens the living room straight onto the garden terrace." },
          { id: "drive", x: 72, y: 88, material: "travertine", name: "Travertine drive", text: "Large-format travertine paving runs from the drive and carport to the front terrace." },
        ],
      },
      {
        id: "living",
        label: "Living",
        level: "ground",
        zones: ["living", "kitchen"],
        image: IMG_VE("02-living.jpg"),
        alt: "Open-plan living room with cream sofas, travertine floor, oak slat screen and white marble kitchen island",
        cam: { s: 1, x: 0, y: 0 },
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
        id: "pool",
        label: "Pool / Terrace",
        level: "ground",
        zones: ["pool"],
        image: IMG_VE("03-pool.jpg"),
        alt: "Turquoise infinity pool beside a sunken fire-pit lounge with the villa behind and the sea on the horizon",
        cam: { s: 1, x: 0, y: 0 },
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
        id: "suite",
        label: "Suite",
        level: "first",
        zones: ["master"],
        image: IMG_VE("04-suite.jpg"),
        alt: "Primary bedroom with oak-panelled wall, cream bedding, sea-view balcony and glass dressing room",
        cam: { s: 1, x: 0, y: 0 },
        title: "Private sanctuary",
        body: "The primary suite sits behind a full-height oak wall. Beyond it, a glass-and-oak dressing room leads to a spa bathroom with a freestanding bath, and the bed faces a balcony over the sea.",
        facts: ["Primary bedroom with sea-view balcony", "Walk-in glass and oak dressing room", "En-suite spa bathroom"],
        hotspots: [
          { id: "wall", x: 55, y: 27, material: "oak", name: "Oak-panelled bed wall", text: "Floor-to-ceiling oak veneer anchors the bed and hides the dressing room and bathroom behind it." },
          { id: "dress", x: 84, y: 42, material: "glass", name: "Glass dressing room", text: "Smoked-glass wardrobe fronts with integrated warm lighting, framed in the same oak as the bed wall." },
          { id: "bath", x: 91, y: 62, material: "travertine", name: "Spa bathroom", text: "A freestanding stone-white bath set against travertine-toned walls." },
          { id: "balcony", x: 22, y: 46, material: "glass", name: "Sea-view balcony", text: "A full-width slider opens onto a glass-balustraded balcony looking across the coast." },
        ],
      },
      {
        id: "roof",
        label: "Roof",
        level: "roof",
        zones: ["terrace", "pergola"],
        image: IMG_VE("05-roof.jpg"),
        alt: "Roof terrace lounge under an oak pergola with cream sofas, glass balustrade and the coastline at sunset",
        cam: { s: 1, x: 0, y: 0 },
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
    deliverables: [
      "Interactive building experience",
      "Level-by-level 3D model",
      "Photo walkthrough with hotspots",
      "Material inspection module",
      "Responsive, mobile-first build",
      "Accessible keyboard & screen-reader support",
    ],
    stack: ["React", "Next.js", "Three.js", "GSAP", "Tailwind CSS", "Git / GitHub"],
  },
  {
    id: "kato-business-hub",
    title: "Kato Business Hub",
    location: "Paphos, Cyprus",
    year: "2026",
    status: "Commercial showcase",
    categories: ["Commercial", "Investor brief", "Interactive showcase"],
    client: { name: "", role: "" },
    credit: "Presentation by Deviro",
    cardCredit: "Commercial · 5 floors",
    liveUrl: "https://abdulla-abuhani.github.io/Kato-Business-Hub/",
    tagline: "Five floors of business on the coastal avenue, explored unit by unit.",
    summary:
      "Kato Business Hub is a five-floor commercial building with a roof deck on Paphos' coastal avenue: a flagship showroom, a full-floor executive office and a duplex headquarters with a rooftop pavilion. Deviro built its investor-grade sales experience: a floor explorer with day and evening cutaways, room-by-room specifications, a rooftop view, sale and lease figures with shell or fitted yields, and a private-tour enquiry flow.",
    cover: IMG_HUB("hub-exterior.webp"),
    images: { hero: IMG_HUB("hub-exterior.webp") },
    specs: [
      { label: "Floors", value: "5", unit: "+ roof deck" },
      { label: "Lettable", value: "985", unit: "m² in 3 units" },
      { label: "Energy", value: "A", unit: "class (est.)" },
    ],
    unitExtraLabel: "Outdoor · parking",
    units: [
      { name: "Flagship Showroom & Atrium", level: "Ground", area: "260 m²", extra: "45 m² covered frontage · 4 bays", price: "~€1,050,000 + VAT", yield: "5.9% shell · 7.1% fitted" },
      { name: "Full-Floor Executive Office", level: "Level 02", area: "285 m²", extra: "55 m² wraparound veranda · 6 bays", price: "~€1,150,000 + VAT", yield: "5.9% shell · 7.1% fitted" },
      { name: "Duplex HQ & Rooftop Pavilion", level: "Levels 03–04", area: "440 m²", extra: "140 m² terraces & rooftop · 10 bays", price: "~€1,950,000 + VAT", yield: "6.0% shell · 7.0% fitted" },
    ],
    figuresNote:
      "Indicative guide figures from the demo, ex-VAT. Yields are gross on the base price, for core-and-shell or turnkey-fitted lease rents; fit-out is quoted separately.",
    palettes: [
      { name: "Walnut & bronze", colors: ["#2A1F18", "#C9A278"] },
      { name: "Concrete & slate", colors: ["#1A2228", "#A3C0CF"] },
      { name: "Travertine & champagne", colors: ["#EFE6D8", "#B08D5B"] },
    ],
    materials: [
      { id: "terrazzo", look: "terrazzo", name: "Terrazzo", tone: "#E6E2DA", texture: "terrazzo", where: "Showroom, office and lounge floors", note: "Polished terrazzo runs through the atrium and office floors: hard-wearing, light-reflecting and calm under a busy client flow." },
      { id: "walnut", look: "walnut", name: "Smoked walnut", tone: "#5C3F2C", texture: "wood", where: "Ceiling slats, joinery, reception desks", note: "Smoked walnut warms the concrete: slatted ceilings over the showroom, full-height joinery and the bronze-and-walnut reception desk." },
      { id: "concrete", look: "concrete", name: "Board-formed concrete", tone: "#C9C6C0", texture: "concrete", where: "Structure, cores and columns", note: "The structure is left honest: board-formed concrete cores, columns and planters give the building its architectural weight." },
      { id: "glass", look: "glass", name: "Acoustic glazing", tone: "#BFD0D2", texture: "glass", where: "Full-height glazing, glass partitions, balustrades", note: "Full-height acoustic laminated glazing keeps showroom displays visible from the avenue and opens the offices to the sea." },
    ],
    site: { w: 260, d: 215 },
    trees: [
      [12, 40],
      [12, 150],
      [246, 30],
      [246, 196],
      [150, 206],
    ],
    levels: [
      {
        id: "gf",
        name: "Ground · Showroom",
        short: "GF",
        zones: [
          { id: "gallery", label: "Display Gallery", x: 30, y: 20, w: 90, h: 100, facade: "glass", floor: "terrazzo" },
          { id: "atrium", label: "Reception Atrium", x: 120, y: 20, w: 110, h: 100, facade: "glass", floor: "terrazzo" },
          { id: "mezz", label: "Mezzanine Access", x: 30, y: 120, w: 90, h: 60, facade: "concrete", floor: "terrazzo" },
          { id: "boh", label: "Back of House", x: 120, y: 120, w: 110, h: 60, facade: "concrete", floor: "concrete" },
          { id: "frontage", label: "Street Frontage", x: 30, y: 180, w: 200, h: 26, kind: "paving", floor: "terrazzo" },
        ],
      },
      {
        id: "l1",
        name: "Level 01",
        short: "L1",
        zones: [{ id: "l1floor", label: "Level 01", x: 30, y: 20, w: 200, h: 160, facade: "glass", floor: "terrazzo" }],
      },
      {
        id: "l2",
        name: "Level 02 · Full floor",
        short: "L2",
        zones: [
          { id: "core2", label: "Server Core & Restrooms", x: 30, y: 20, w: 50, h: 50, facade: "concrete", floor: "concrete" },
          { id: "pod2", label: "Offices & Meeting Pod", x: 80, y: 20, w: 70, h: 50, facade: "glass", floor: "terrazzo" },
          { id: "ceo2", label: "Corner CEO Suite", x: 150, y: 20, w: 80, h: 50, facade: "glass", floor: "terrazzo" },
          { id: "lounge2", label: "Reception & Client Lounge", x: 30, y: 70, w: 60, h: 95, facade: "walnut", floor: "terrazzo" },
          { id: "board2", label: "12-Seat Boardroom", x: 90, y: 70, w: 60, h: 45, facade: "glass", floor: "terrazzo" },
          { id: "bar2", label: "Espresso Bar & Lounge", x: 150, y: 70, w: 80, h: 45, facade: "walnut", floor: "terrazzo" },
          { id: "work2", label: "Open-Plan Workspace", x: 90, y: 115, w: 140, h: 50, facade: "glass", floor: "terrazzo" },
          { id: "veranda2", label: "Wraparound Veranda", x: 30, y: 165, w: 200, h: 15, kind: "terrace", floor: "terrazzo" },
        ],
      },
      {
        id: "l3",
        name: "Level 03 · Duplex",
        short: "L3",
        zones: [
          { id: "work3", label: "Open Workspace", x: 30, y: 20, w: 140, h: 145, facade: "glass", floor: "terrazzo" },
          { id: "support3", label: "Private Offices & Support", x: 170, y: 20, w: 60, h: 145, facade: "walnut", floor: "terrazzo" },
          { id: "terrace3", label: "Terrace", x: 30, y: 165, w: 200, h: 15, kind: "terrace", floor: "terrazzo" },
        ],
      },
      {
        id: "l4",
        name: "Level 04 · Duplex",
        short: "L4",
        zones: [
          { id: "lounge4", label: "Reception Lounge", x: 30, y: 20, w: 70, h: 70, facade: "walnut", floor: "terrazzo" },
          { id: "board4", label: "Glass Boardroom", x: 100, y: 20, w: 70, h: 70, facade: "glass", floor: "terrazzo" },
          { id: "bar4", label: "Espresso Bar", x: 170, y: 20, w: 60, h: 70, facade: "walnut", floor: "terrazzo" },
          { id: "exec4", label: "Executive Corner Suite", x: 170, y: 90, w: 60, h: 90, facade: "glass", floor: "terrazzo" },
          { id: "terrace4", label: "Planted Terrace", x: 30, y: 90, w: 140, h: 90, kind: "terrace", floor: "terrazzo" },
        ],
      },
      {
        id: "rd",
        name: "Roof deck",
        short: "RD",
        roof: true,
        zones: [
          { id: "pavilion", label: "Rooftop Pavilion", x: 30, y: 20, w: 100, h: 90, kind: "pergola", floor: "walnut", timber: "walnut" },
          { id: "deck", label: "Roof Deck", x: 130, y: 20, w: 100, h: 160, kind: "terrace", floor: "walnut" },
          { id: "corerd", label: "Lift & Stair Core", x: 30, y: 110, w: 100, h: 70, kind: "core", facade: "concrete" },
        ],
      },
    ],
    views: [
      {
        id: "exterior",
        label: "Exterior",
        level: null,
        image: IMG_HUB("hub-exterior.webp"),
        fit: "contain",
        aspect: 0.75,
        alt: "Kato Business Hub: five-storey concrete and walnut building with planted balconies and a rooftop pavilion beside the sea",
        title: "Five floors, facing the sea",
        body: "A showroom, full-floor offices and a duplex headquarters on Paphos' coastal avenue, in board-formed concrete, smoked walnut and brushed bronze.",
        facts: ["5 floors + roof deck", "Coastal frontage with open sea views", "Energy class A (estimated)"],
        hotspots: [
          { id: "showroom-glass", x: 45, y: 68, material: "glass", name: "Showroom glazing", text: "Full-height glazing to the coastal avenue keeps displays visible from the road and the seafront." },
          { id: "fins", x: 55, y: 37, material: "walnut", name: "Walnut fins", text: "Vertical smoked-walnut fins shade the office floors and give the façade its rhythm." },
          { id: "core", x: 19, y: 47, material: "concrete", name: "Board-formed core", text: "The lift and stair core is cast in board-formed concrete, left exposed as part of the architecture." },
          { id: "roof", x: 53, y: 24, material: "glass", name: "Rooftop pavilion", text: "A glazed pavilion and louvred pergola crown the duplex headquarters, with a deck facing the sunset." },
        ],
      },
      {
        id: "showroom",
        label: "Showroom",
        level: "gf",
        zones: ["atrium", "gallery"],
        image: IMG_HUB("hub-showroom.webp"),
        alt: "Double-height showroom atrium with an olive tree, walnut and bronze reception desk and full-height glazing to the sea",
        title: "Flagship Showroom & Atrium",
        body: "A double-height arrival space around a mature olive tree, with a flexible display gallery beneath slatted walnut and a concrete stair to glazed mezzanine suites.",
        facts: ["260 m² internal · 45 m² covered frontage", "Double-height atrium, est. 6.2 m", "4 covered parking bays"],
        hotspots: [
          { id: "atrium", x: 63, y: 76, material: "terrazzo", name: "Reception Atrium · 96 m²", text: "Double-height arrival space with polished terrazzo and a bronze-and-walnut reception desk." },
          { id: "mezz", x: 46, y: 42, material: "concrete", name: "Mezzanine Access · 38 m²", text: "An open concrete stair leads from the atrium to glazed mezzanine meeting rooms, separately access-controlled." },
          { id: "frontage", x: 87, y: 42, material: "glass", name: "Street Frontage Glazing · 45 m²", text: "Full-height acoustic laminated glazing to the street and the sea." },
          { id: "gallery", x: 17, y: 60, material: "walnut", name: "Display Gallery · 92 m²", text: "A flexible display and consultation zone beneath a slatted walnut ceiling with track lighting." },
        ],
      },
      {
        id: "level-02",
        label: "Level 02",
        level: "l2",
        zones: ["core2", "pod2", "ceo2", "lounge2", "board2", "bar2", "work2"],
        image: IMG_HUB("hub-l02-day.webp"),
        imageEvening: IMG_HUB("hub-l02-evening.webp"),
        alt: "Isometric cutaway of the Level 02 full-floor office with boardroom, open workspace and planted veranda",
        title: "Full-Floor Executive Office",
        body: "A whole floor with a client lounge, open workspace, 12-seat boardroom and a corner CEO suite, wrapped by a planted veranda. Switch to evening to see it lit.",
        facts: ["285 m² internal · 55 m² wraparound veranda", "6 covered parking bays", "South-west aspect, sunset exposure"],
        hotspots: [
          { id: "lounge", x: 36, y: 60, material: "walnut", name: "Reception & Client Lounge · 32 m²", text: "A walnut-slatted reception desk with soft seating alongside. 3.2 m clear ceiling." },
          { id: "work", x: 53, y: 68, material: "terrazzo", name: "Open-Plan Tech Workspace · 96 m²", text: "Daylit bench desking opening onto the veranda, with a raised-floor allowance and zoned VRV." },
          { id: "board", x: 51, y: 48, material: "glass", name: "12-Seat Executive Boardroom · 36 m²", text: "Glass-walled boardroom with a 12-seat walnut table and an integrated display wall." },
          { id: "ceo", x: 77, y: 46, material: "glass", name: "Corner CEO Suite · 30 m²", text: "A private corner office glazed on two sides, with an uninterrupted line to the sea." },
          { id: "pod", x: 58, y: 31, material: "glass", name: "Secondary Office & Meeting Pod · 42 m²", text: "Enclosed rooms for department heads, calls and small meetings, in acoustic glass." },
          { id: "bar", x: 67, y: 54, material: "walnut", name: "Staff Espresso Bar & Lounge · 24 m²", text: "An espresso bar and curved booths for breaks and informal meetings." },
          { id: "core", x: 31, y: 32, material: "concrete", name: "Server Core & Restrooms · 25 m²", text: "Plant, fibre-ready IT and restrooms kept along the rear wall." },
        ],
      },
      {
        id: "ceo-suite",
        label: "CEO Suite",
        level: "l2",
        zones: ["ceo2"],
        image: IMG_HUB("hub-executive.webp"),
        fit: "contain",
        aspect: 0.75,
        alt: "Corner executive office with walnut desk and joinery, terrazzo floor and full-height glazing to the sea",
        title: "Corner CEO Suite",
        body: "A private corner office with full-height glazing on two sides, its own terrace edge and an uninterrupted line to the sea.",
        facts: ["30 m², south-west aspect", "Two-sided, full-height low-E glazing", "Walnut joinery, terrazzo floor"],
        hotspots: [
          { id: "glazing", x: 66, y: 45, material: "glass", name: "Two-sided glazing", text: "Full-height, low-E glazing on two sides opens the office to the terrace and the sea." },
          { id: "joinery", x: 11, y: 42, material: "walnut", name: "Walnut joinery", text: "Full-height walnut shelving and cabinets with integrated warm lighting." },
          { id: "floor", x: 40, y: 88, material: "terrazzo", name: "Terrazzo floor", text: "Polished terrazzo carries through from the reception floors." },
          { id: "pier", x: 29, y: 44, material: "concrete", name: "Concrete pier", text: "A board-formed concrete pier frames the glazing, left exposed." },
        ],
      },
      {
        id: "duplex",
        label: "Duplex HQ",
        level: "l4",
        zones: ["lounge4", "board4", "bar4", "exec4", "terrace4"],
        image: IMG_HUB("hub-duplex-day.webp"),
        imageEvening: IMG_HUB("hub-duplex-night.webp"),
        fit: "contain",
        aspect: 1.122,
        backdrop: { day: "#FFFFFF", evening: "#FFFFFF" },
        alt: "Isometric cutaway of the duplex headquarters with open workspace, glass boardroom, lounge and planted terraces",
        title: "Duplex HQ & Rooftop Pavilion",
        body: "The flagship suite: two connected floors with an open workspace, glass boardroom and executive corner suite, planted terraces and direct access to the rooftop pavilion.",
        facts: ["440 m² internal over two floors", "140 m² terraces and rooftop", "10 covered parking bays"],
        hotspots: [
          { id: "lounge", x: 49, y: 45, material: "walnut", name: "Reception Lounge · 52 m²", text: "Lounge seating at the heart of the upper floor, where clients arrive from the lift core." },
          { id: "work", x: 49, y: 57, material: "terrazzo", name: "Open Workspace · 168 m²", text: "Open desking along the glazed front, with project tables behind." },
          { id: "board", x: 38, y: 33, material: "glass", name: "Glass Boardroom · 44 m²", text: "A glass-fronted, 12-seat boardroom with cove lighting and a display wall." },
          { id: "exec", x: 77, y: 36, material: "glass", name: "Executive Corner Suite · 38 m²", text: "A private corner office glazed on two sides, open to the sea." },
          { id: "bar", x: 58, y: 34, material: "walnut", name: "Espresso Bar · 26 m²", text: "A compact kitchen with a stone-topped island beside the lounge." },
          { id: "terrace", x: 74, y: 60, material: "concrete", name: "Planted Terrace · 80 m²", text: "A sheltered sea-side terrace with built-in planters, under a louvred canopy." },
        ],
      },
      {
        id: "rooftop",
        label: "Rooftop",
        level: "rd",
        zones: ["pavilion", "deck"],
        image: IMG_HUB("hub-rooftop-sunset.webp"),
        alt: "Rooftop pavilion and deck under a louvred pergola with lounge seating, olive trees and a sunset over the sea",
        title: "Rooftop Pavilion & Deck",
        body: "The duplex opens onto a rooftop pavilion and deck under a louvred canopy, facing the sunset over the coast: a venue for clients, launches and the team.",
        facts: ["Direct access from the duplex core", "Louvred solar pergola", "Frameless glass balustrade"],
        hotspots: [
          { id: "pergola", x: 38, y: 27, material: null, name: "Louvred solar pergola", text: "Bronze-toned louvres shade the lounge, with warm lighting built into the frame." },
          { id: "deck", x: 47, y: 77, material: "walnut", name: "Timber deck", text: "A raised timber deck with lit steps, set above the planted edge." },
          { id: "balustrade", x: 72, y: 66, material: "glass", name: "Frameless glass balustrade", text: "Clear glass keeps the edge safe without interrupting the view to the coast." },
          { id: "planting", x: 10, y: 62, material: "concrete", name: "Olive planters", text: "Concrete planters with olive trees and Mediterranean planting frame the deck." },
        ],
      },
    ],
    deliverables: [
      "Floor and unit explorer",
      "Day / evening cutaways",
      "Room specification cards",
      "Sale & lease yield toggles",
      "Three finish palettes",
      "Private-tour enquiry flow",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)", "JSON config", "Git / GitHub Pages"],
  },
  {
    id: "kato-studio-loft",
    title: "Kato Studio & Loft",
    location: "Paphos, Cyprus",
    year: "2026",
    status: "Residential showcase",
    categories: ["Residential", "Investor brief", "Interactive showcase"],
    client: { name: "ABH Group", role: "Deviro, ABH Group" },
    credit: "By Deviro, ABH Group",
    cardCredit: "Residences · 450 m from the sea",
    liveUrl: "https://abdulla-abuhani.github.io/Kato-Studio-Loft/",
    tagline: "Limestone and oak residences, 450 m from the Mediterranean.",
    summary:
      "Kato Studio & Loft is a residential building in Paphos, 450 m from the sea, with homes from a 42 m² studio to a 104 m² two-bedroom Sky Loft. Deviro's showcase flies from the exterior into an isometric dollhouse of each home, fades it from day to evening, opens room views and specification cards, switches between three finish palettes, and estimates gross yields for furnished or unfurnished letting.",
    cover: IMG_LOFT("loft-exterior.webp"),
    images: { hero: IMG_LOFT("loft-exterior.webp") },
    specs: [
      { label: "To the sea", value: "450", unit: "m" },
      { label: "Homes", value: "42–104", unit: "m²" },
      { label: "Energy", value: "A", unit: "class" },
    ],
    unitExtraLabel: "Aspect · layout",
    units: [
      { name: "Studio", level: "Level 04", area: "42 m²", extra: "South · open-plan with covered veranda", price: "≈ €145,000 + VAT", yield: "7.4% furnished · 6.6% unfurnished" },
      { name: "1-Bed Loft", level: "Level 06", area: "68 m²", extra: "South-west · bedroom, study and terrace", price: "≈ €215,000 + VAT", yield: "7.4% furnished · 6.6% unfurnished" },
      { name: "Sky Loft", level: "Level 08", area: "104 m²", extra: "South-west · 2 bedrooms, 34 m² roof terrace", price: "≈ €365,000 + VAT", yield: "7.4% furnished · 6.6% unfurnished" },
    ],
    figuresNote:
      "Approximate Paphos guide prices from the demo, excluding VAT. Yields are gross estimates on the pre-VAT price (turnkey furnished short-term vs unfurnished), not guarantees. Areas and layouts are indicative.",
    palettes: [
      { name: "Limestone & oak", colors: ["#E9DFCC", "#B38D61"] },
      { name: "Limestone & walnut", colors: ["#DFD1C0", "#6F4522"] },
      { name: "Limewash & pale ash", colors: ["#F3F1EB", "#B5694C"] },
    ],
    materials: [
      { id: "limestone", look: "limestone", name: "Limestone", tone: "#E9DFCC", texture: "limestone", where: "Façade cladding and piers", note: "Warm limestone clads the façade and piers, giving the building its sun-bleached Paphos character." },
      { id: "oak", look: "oak", name: "Oak", tone: "#B38D61", texture: "wood", where: "Floors, kitchens, fluted bed walls, fins", note: "Pale oak boards, full-height oak kitchens and fluted, back-lit bed walls run through every home, echoed by oak fins outside." },
      { id: "travertine", look: "travertine", name: "Travertine", tone: "#DCCDB2", texture: "stone", where: "Kitchen islands, bathrooms, terraces", note: "Travertine islands, bathroom walls and terrace paving bring natural stone into each layout." },
      { id: "glass", look: "glass", name: "Glass", tone: "#C4D6D4", texture: "glass", where: "Sliding walls and terrace balustrades", note: "Full-height sliders and glass balustrades open living spaces to the terraces and the sea view." },
    ],
    site: { w: 160, d: 140 },
    trees: [
      [8, 30],
      [150, 128],
    ],
    levels: [
      {
        id: "l04",
        name: "Level 04 · Studio",
        short: "04",
        zones: [
          { id: "living04", label: "Living & Sleeping", x: 20, y: 20, w: 60, h: 45, facade: "glass", floor: "oak" },
          { id: "kitchen04", label: "Kitchen & Dining", x: 80, y: 20, w: 32, h: 25, facade: "oak", floor: "oak" },
          { id: "bath04", label: "Shower Room", x: 80, y: 45, w: 32, h: 20, facade: "limestone", floor: "travertine" },
          { id: "veranda04", label: "Covered Veranda", x: 20, y: 65, w: 92, h: 18, kind: "terrace", floor: "travertine" },
        ],
      },
      {
        id: "l06",
        name: "Level 06 · 1-Bed Loft",
        short: "06",
        zones: [
          { id: "living06", label: "Living & Terrace", x: 20, y: 20, w: 62, h: 50, facade: "glass", floor: "oak" },
          { id: "master06", label: "Master Suite & Study", x: 82, y: 20, w: 50, h: 45, facade: "glass", floor: "oak" },
          { id: "kitchen06", label: "Kitchen & Island", x: 82, y: 65, w: 30, h: 25, facade: "limestone", floor: "oak" },
          { id: "bath06", label: "Bathroom", x: 112, y: 65, w: 20, h: 25, facade: "limestone", floor: "travertine" },
          { id: "veranda06", label: "Covered Veranda", x: 20, y: 70, w: 62, h: 20, kind: "terrace", floor: "travertine" },
        ],
      },
      {
        id: "l08",
        name: "Level 08 · Sky Loft",
        short: "08",
        zones: [
          { id: "living08", label: "Living & Dining", x: 20, y: 20, w: 60, h: 50, facade: "glass", floor: "oak" },
          { id: "master08", label: "Main Suite", x: 80, y: 20, w: 50, h: 40, facade: "glass", floor: "oak" },
          { id: "kitchen08", label: "Kitchen & Island", x: 20, y: 70, w: 60, h: 22, facade: "limestone", floor: "travertine" },
          { id: "guest08", label: "Guest Bedroom", x: 80, y: 60, w: 30, h: 32, facade: "limestone", floor: "oak" },
          { id: "bath08", label: "Bathroom", x: 110, y: 60, w: 20, h: 32, facade: "limestone", floor: "travertine" },
          { id: "terrace08", label: "Roof Terrace", x: 20, y: 92, w: 110, h: 26, kind: "pergola", floor: "travertine", timber: "oak" },
        ],
      },
    ],
    views: [
      {
        id: "exterior",
        label: "Exterior",
        level: null,
        image: IMG_LOFT("loft-exterior.webp"),
        fit: "contain",
        aspect: 0.75,
        alt: "Kato Studio & Loft: a limestone and oak residential building with planted balconies and glass balustrades, the sea behind",
        title: "Limestone and oak, 450 m from the sea",
        body: "A residential building of limestone piers, oak fins and planted, glass-fronted balconies, a short walk from the Mediterranean in Paphos.",
        facts: ["Homes from 42 m² to 104 m²", "South and south-west aspects", "Energy class A"],
        hotspots: [
          { id: "limestone", x: 26, y: 62, material: "limestone", name: "Limestone façade", text: "Limestone-clad piers and slab edges give the building its warm, sun-bleached tone." },
          { id: "fins", x: 58, y: 38, material: "oak", name: "Oak fins", text: "Vertical oak fins between the windows add warmth and shade to the façade." },
          { id: "balconies", x: 49, y: 32, material: "glass", name: "Glass balustrades", text: "Planted balconies with clear glass balustrades keep the views open." },
          { id: "sea", x: 92, y: 51, material: null, name: "The sea, 450 m away", text: "The Mediterranean sits a short walk from the building, visible from the upper homes." },
        ],
      },
      {
        id: "studio",
        label: "Studio",
        level: "l04",
        zones: ["living04", "kitchen04"],
        image: IMG_LOFT("loft-room-studio.webp"),
        alt: "Open-plan studio with an oak kitchen, travertine island, sofa, fluted oak bed wall and sliders to a sea-view veranda",
        title: "Open-Plan Studio & Veranda",
        body: "A compact, south-facing open-plan studio: an oak kitchen and dining corner, living and sleeping under a fluted, back-lit oak wall, and a covered veranda.",
        facts: ["42 m² total, south facing", "Living & sleeping 22 m² · veranda 8 m²", "Full-height oak kitchen"],
        hotspots: [
          { id: "kitchen", x: 15, y: 32, material: "oak", name: "Oak kitchen", text: "Full-height oak cabinetry with built-in oven and integrated fridge." },
          { id: "bedwall", x: 79, y: 30, material: "oak", name: "Fluted oak bed wall", text: "A back-lit, fluted oak wall frames the sleeping area." },
          { id: "sliders", x: 56, y: 40, material: "glass", name: "Sliders to the veranda", text: "Full-height sliders open the studio onto its south-facing veranda." },
          { id: "island", x: 26, y: 62, material: "travertine", name: "Travertine island", text: "A travertine-topped island with seating for three." },
        ],
      },
      {
        id: "loft-dollhouse",
        label: "1-Bed Loft",
        level: "l06",
        zones: ["living06", "master06", "kitchen06", "bath06", "veranda06"],
        image: IMG_LOFT("loft-dollhouse-day.webp"),
        imageEvening: IMG_LOFT("loft-dollhouse-night.webp"),
        fit: "contain",
        aspect: 0.75,
        backdrop: { day: "#F2EFE9", evening: "linear-gradient(180deg,#4B6184,#2C4060)" },
        alt: "Isometric dollhouse of the one-bedroom loft: oak kitchen and island, living room, study, bedroom, bathroom and terrace",
        title: "1-Bed Loft · Dollhouse",
        body: "The whole one-bedroom loft at a glance, with a study and a south-west terrace. Switch to evening to see it lit.",
        facts: ["68 m² total, south-west facing", "Living & terrace 34 m² · suite & study 22 m²", "Travertine island kitchen"],
        hotspots: [
          { id: "living", x: 49, y: 62, material: "oak", name: "Living & Terrace · 34 m²", text: "Living room (20 m²) and covered veranda (14 m²), facing south-west to the sea." },
          { id: "master", x: 73, y: 44, material: "oak", name: "Master Suite & Study · 22 m²", text: "Acoustic glazing, fitted oak joinery and a study desk off the bedroom." },
          { id: "kitchen", x: 27, y: 52, material: "travertine", name: "Smart Kitchen & Island · 7 m²", text: "Travertine island with induction hob and seating for four; full-height oak with a fluted upper run." },
          { id: "terrace", x: 72, y: 60, material: "glass", name: "Glass-fronted terrace", text: "The terrace runs along the living room and bedroom behind a frameless glass balustrade." },
        ],
      },
      {
        id: "living",
        label: "Living",
        level: "l06",
        zones: ["living06", "veranda06"],
        image: IMG_LOFT("loft-room-living.webp"),
        alt: "Loft living room with an oak floor and kitchen, travertine island and sliders opening to a sea-view terrace",
        title: "Living & Terrace",
        body: "Sliders open the living room onto a covered terrace with a south-west sea view, beside an oak kitchen with a travertine island.",
        facts: ["South-west sea exposure", "Living room 20 m² · veranda 14 m²", "Oak floors and joinery"],
        hotspots: [
          { id: "island", x: 21, y: 62, material: "travertine", name: "Travertine island", text: "Travertine worktop and side panels with an induction hob." },
          { id: "shelves", x: 94, y: 33, material: "oak", name: "Oak shelving", text: "Full-height oak shelving and media wall." },
          { id: "sliders", x: 70, y: 40, material: "glass", name: "Sliding glass wall", text: "Wide sliders open the room fully to the terrace and the sea view." },
          { id: "floor", x: 47, y: 86, material: "oak", name: "Pale oak boards", text: "Wide pale-oak boards run through the living space." },
        ],
      },
      {
        id: "suite",
        label: "Suite",
        level: "l06",
        zones: ["master06"],
        image: IMG_LOFT("loft-room-master.webp"),
        alt: "Master bedroom with a fluted, back-lit oak wall, oak wardrobes, a study desk by the window and a travertine en-suite",
        title: "Master Suite & Study",
        body: "A calm bedroom behind a fluted, back-lit oak wall, with full-height oak wardrobes, a study desk at the window and a travertine en-suite.",
        facts: ["22 m² suite & study", "Acoustic glazing", "Fitted oak joinery"],
        hotspots: [
          { id: "wall", x: 33, y: 30, material: "oak", name: "Fluted oak wall", text: "A fluted oak headboard wall with concealed warm lighting." },
          { id: "wardrobes", x: 60, y: 46, material: "oak", name: "Oak wardrobes", text: "Full-height fitted oak wardrobes." },
          { id: "ensuite", x: 9, y: 42, material: "travertine", name: "Travertine en-suite", text: "The bathroom is lined in travertine-toned stone." },
          { id: "window", x: 88, y: 42, material: "glass", name: "Study window", text: "A desk at the full-height window, looking over the trees to the sea." },
        ],
      },
      {
        id: "sky-loft",
        label: "Sky Loft",
        level: "l08",
        zones: ["living08", "terrace08"],
        image: IMG_LOFT("loft-room-penthouse.webp"),
        alt: "Sky Loft living and dining room glazed on two sides, opening to a wraparound roof terrace with sea views",
        title: "Sky Loft Living & Wraparound Terrace",
        body: "The two-bedroom penthouse: living and dining glazed on two sides, opening to a 34 m² wraparound roof terrace with dining for six under a slatted pergola.",
        facts: ["104 m² total, south-west facing", "2 bedrooms · 34 m² roof terrace", "Glazed on two sides"],
        hotspots: [
          { id: "corner", x: 60, y: 40, material: "glass", name: "Corner glazing", text: "Full-height sliders on two sides dissolve the corner of the room." },
          { id: "kitchen", x: 24, y: 34, material: "oak", name: "Oak kitchen", text: "Full-height oak cabinetry with built-in double oven." },
          { id: "island", x: 30, y: 55, material: "travertine", name: "Travertine island", text: "A travertine island with induction hob and seating for four." },
          { id: "terrace", x: 82, y: 56, material: null, name: "Wraparound terrace · 34 m²", text: "The terrace wraps two sides of the apartment, with loungers, potted olives and a dining table under a pergola." },
        ],
      },
    ],
    deliverables: [
      "Exterior-to-dollhouse flythrough",
      "Day / evening dollhouse",
      "Room views & specification cards",
      "Three finish palettes",
      "Furnished vs unfurnished yields",
      "Brochure & viewing enquiry flow",
    ],
    stack: ["HTML5", "CSS3", "JavaScript (ES6+)", "Canvas frame sequences", "Git / GitHub Pages"],
  },
  // ── Template for the next project ─────────────────────────────────────────
  // Only id, title, location, year, categories, client, summary and cover are
  // required. Without `views`, one view per level is generated automatically;
  // without images, the building experience shows the 3D model only.
  // {
  //   id: "project-slug",
  //   title: "Project name",
  //   location: "Limassol, Cyprus",
  //   year: "2026",
  //   categories: ["Residential"],
  //   client: { name: "Developer name", role: "Developer" },
  //   summary: "One-paragraph overview.",
  //   cover: "img/projects/project-slug/cover.jpg",
  //   specs: [{ label: "Plot", value: "600", unit: "m²" }],
  //   site: { w: 300, d: 200 },
  //   levels: [{ id: "ground", name: "Ground floor", short: "GF", zones: [...] }],
  //   views: [...], materials: [...], deliverables: [], stack: [],
  // },
];

/** Number of "coming soon" placeholders shown after real projects in the index. */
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
  { id: "work", label: "Work" },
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

.dv-tex-terrazzo { background-image:
  radial-gradient(circle at 20% 30%, rgba(110,100,88,.55) 0 1.5px, transparent 2px),
  radial-gradient(circle at 70% 60%, rgba(160,140,115,.6) 0 1.2px, transparent 1.7px),
  radial-gradient(circle at 45% 80%, rgba(90,86,80,.5) 0 1px, transparent 1.5px);
  background-size: 11px 11px, 13px 13px, 9px 9px; }
.dv-tex-concrete { background-image:
  linear-gradient(180deg, rgba(255,255,255,.18), rgba(0,0,0,.06)),
  repeating-linear-gradient(0deg, rgba(60,60,60,.07) 0 1px, transparent 1px 16px),
  radial-gradient(circle at 30% 40%, rgba(0,0,0,.08) 0 1px, transparent 1.5px);
  background-size: auto, auto, 7px 7px; }
.dv-tex-limestone { background-image:
  repeating-linear-gradient(0deg, rgba(150,125,90,.14) 0 1px, transparent 1px 18px),
  repeating-linear-gradient(90deg, rgba(150,125,90,.10) 0 1px, transparent 1px 36px),
  radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.5), transparent 60%); }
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
      <div role="alert" style={{ minHeight: "100vh", boxSizing: "border-box", background: "#13203B", color: "#F7F5F0", padding: "max(32px, env(safe-area-inset-top)) 22px 32px", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif" }}>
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
function SafeImage({ src, alt, className = "", imgClassName = "", fallback, priority = false }) {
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
              Deviro turns drawings and renders into interactive, browser-based 3D showcases for real estate developers, property groups
              and architects, so buyers can walk through a home before construction begins.
            </p>
          </Reveal>
          <Reveal delay={240} className="mt-9 flex flex-wrap items-center gap-3">
            <Button href={`#${project.id}`} onClick={open}>
              Explore {project.title}
            </Button>
            <Button href="#studio" variant="light">
              How we work
            </Button>
          </Reveal>
          <Reveal delay={320}>
            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-[#9E7B4F]/40 pt-7">
              {project.specs.map((s) => (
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
    units: [],
    palettes: [],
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
/** Maps a project's material ids to model render looks (glass, oak, walnut, travertine, limestone, terrazzo, concrete, plaster). */
const LookContext = React.createContext({});

function faceFill(mat, face, uid, looks) {
  const look = (looks && looks[mat]) || mat;
  return lookFill(look, face, uid);
}
function lookFill(mat, face, uid) {
  if (mat === "walnut") return face === "top" ? `url(#${uid}-walf)` : `url(#${uid}-walv)`;
  if (mat === "terrazzo") return face === "top" ? `url(#${uid}-terr)` : face === "right" ? "#E4E0D8" : "#D2CDC3";
  if (mat === "limestone") return face === "top" ? `url(#${uid}-lime)` : face === "right" ? "#EFE7D8" : "#DCD0BB";
  if (mat === "glass") return `url(#${uid}-glass-${face === "top" ? "right" : face})`;
  if (mat === "oak") return face === "top" ? `url(#${uid}-oakf)` : `url(#${uid}-oakv)`;
  if (mat === "travertine") return face === "top" ? `url(#${uid}-trav)` : face === "right" ? "#E6DAC4" : "#D6C8AF";
  if (mat === "concrete") return face === "top" ? "#F3EFE7" : face === "right" ? "#E9E3D8" : "#D9D1C3";
  return face === "top" ? "#F7F3EC" : face === "right" ? "#F0EAE0" : "#DFD7C9"; // plaster
}

function Face({ pts, mat, face, uid, focus, s, mullions = 0 }) {
  const looks = React.useContext(LookContext);
  const look = looks[mat] || mat;
  const d = poly(pts);
  const dim = focus !== "all" && mat !== focus;
  const match = focus !== "all" && mat === focus;
  return (
    <g>
      <polygon points={d} fill={faceFill(mat, face, uid, looks)} />
      {face === "front" && <polygon points={d} fill="#13203B" opacity={look === "glass" ? 0.04 : 0.06} />}
      {look === "glass" && face !== "top" && <polygon points={d} fill={`url(#${uid}-glass-hi)`} />}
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
  const looks = React.useContext(LookContext);
  const isGlass = (m) => (looks[m] || m) === "glass";
  const f = boxFaces(P, b.x, b.y, b.w, b.d, b.z, b.h);
  const bays = (len) => (glassBays ? Math.max(1, Math.round(len / glassBays)) : 0);
  return (
    <g>
      <Face pts={f.right} mat={mats.right} face="right" uid={uid} focus={focus} s={s} mullions={isGlass(mats.right) ? bays(b.d) : 0} />
      <Face pts={f.front} mat={mats.front} face="front" uid={uid} focus={focus} s={s} mullions={isGlass(mats.front) ? bays(b.w) : 0} />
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
    if (zn.kind === "paving") {
      parts.push({ key: `${zn.id}-paving`, zone: zn.id, x: zn.x, y: zn.y, w: zn.w, d: zn.h, z: z0, h: 1.2, mats: { top: zn.floor || "travertine", right: "concrete", front: "concrete" } });
      return;
    }
    if (zn.kind === "terrace" || zn.kind === "pergola") {
      parts.push({ key: `${zn.id}-deck`, zone: zn.id, x: zn.x, y: zn.y, w: zn.w, d: zn.h, z: z0, h: SLAB, mats: { top: zn.floor || "travertine", right: "concrete", front: "concrete" } });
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
          parts.push({ key: `${zn.id}-post${i}`, x: px, y: py, w: 2, d: 2, z: z0 + SLAB, h: ph, mats: { top: zn.timber || "oak", right: zn.timber || "oak", front: zn.timber || "oak" } })
        );
        for (let yy = zn.y + 2, i = 0; yy < zn.y + zn.h - 2; yy += 4.5, i++) {
          parts.push({ key: `${zn.id}-louvre${i}`, x: zn.x + 1, y: yy, w: zn.w - 2, d: 1.4, z: z0 + SLAB + ph, h: 2.2, mats: { top: zn.timber || "oak", right: zn.timber || "oak", front: zn.timber || "oak" }, order: 1000 });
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
      <pattern id={`${uid}-walf`} width="24" height="2.2" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <rect width="24" height="2.2" fill="#6B4A33" />
        <rect y="1.1" width="24" height="1.1" fill="#634430" />
        <path d="M0 0H24M9 0V1.1M19 1.1V2.2" stroke="#3B2618" strokeWidth=".12" strokeOpacity=".7" />
      </pattern>
      <pattern id={`${uid}-walv`} width="4.2" height="40" patternUnits="userSpaceOnUse">
        <rect width="4.2" height="40" fill="#5A3D29" />
        <rect width="2.6" height="40" fill="#6E4C34" />
        <rect x="2.6" width=".6" height="40" fill="#2E1D12" opacity=".6" />
      </pattern>
      <pattern id={`${uid}-terr`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <rect width="10" height="10" fill="#E9E6DF" />
        <circle cx="2" cy="3" r=".35" fill="#9A9488" />
        <circle cx="6.5" cy="1.5" r=".25" fill="#B8A891" />
        <circle cx="8" cy="6.8" r=".4" fill="#8C877D" />
        <circle cx="3.6" cy="7.6" r=".22" fill="#C3B49C" />
        <path d="M0 0H10M0 0V10" stroke="#C9C3B7" strokeWidth=".12" />
      </pattern>
      <pattern id={`${uid}-lime`} width="16" height="8" patternUnits="userSpaceOnUse" patternTransform={iso}>
        <rect width="16" height="8" fill="#F1EADC" />
        <rect x="8" y="4" width="8" height="4" fill="#EDE4D3" />
        <path d="M0 0H16M0 4H16M0 0V4M8 4V8" stroke="#D3C5AA" strokeWidth=".16" strokeOpacity=".8" />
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
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-full ring-1 ring-black/10"
                style={{
                  background: `conic-gradient(${project.materials
                    .map((mm, i, arr) => `${mm.tone} ${(i / arr.length) * 100}% ${((i + 1) / arr.length) * 100}%`)
                    .join(", ")})`,
                }}
              />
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
  const [tod, setTod] = useState("day"); // lighting for views that have an evening render
  const looks = useMemo(() => {
    const map = {};
    project.materials.forEach((m) => {
      if (m.look) map[m.id] = m.look;
    });
    return map;
  }, [project]);

  const view = views.find((v) => v.id === viewId) || null;
  const level = levels.find((l) => l.id === levelId) || null;
  const zoneIds = view && view.level === levelId ? view.zones : [];
  const status = view && view.image ? imgStatus[view.id] || "loading" : "none";
  const photoAvailable = status === "loaded";
  const showPhoto = mode === "photo" && photoAvailable;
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
          <LookContext.Provider value={looks}>
            <BuildingModel project={project} levelId={levelId} zoneIds={zoneIds} focus={focus} />
          </LookContext.Provider>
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
                  {v.fit === "contain" && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 overflow-hidden"
                      style={{
                        background: (v.backdrop && typeof v.backdrop === "object" ? v.backdrop[tod] || v.backdrop.day : v.backdrop) || "#101B33",
                        transition: `background 1.1s ${EASE}`,
                      }}
                    >
                      {!v.backdrop && (
                        <img src={v.image} alt="" draggable="false" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                      )}
                    </div>
                  )}
                  <div
                    className="absolute"
                    style={
                      v.fit === "contain"
                        ? { top: 0, bottom: 0, left: "50%", height: "100%", aspectRatio: String(v.aspect || 1), transform: "translateX(-50%)" }
                        : { inset: 0 }
                    }
                  >
                    <img
                      src={v.image}
                      alt={v.alt || `${project.title}: ${v.label}`}
                      loading={v.id === views[0].id ? "eager" : "lazy"}
                      decoding="async"
                      draggable="false"
                      onLoad={() => onImg(v.id, "loaded")}
                      onError={() => onImg(v.id, "error")}
                      className={cx("absolute inset-0 h-full w-full select-none", v.fit === "contain" ? "object-contain" : "object-cover")}
                    />
                    {v.imageEvening && (
                      <img
                        src={v.imageEvening}
                        alt={active && tod === "evening" ? `${v.alt || v.label}, evening lighting` : ""}
                        aria-hidden={!(active && tod === "evening")}
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                        className={cx("absolute inset-0 h-full w-full select-none", v.fit === "contain" ? "object-contain" : "object-cover")}
                        style={{ opacity: tod === "evening" ? 1 : 0, transition: `opacity 1.1s ${EASE}` }}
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
                                on ? "scale-110 bg-[#9E7B4F]" : "bg-[#13203B]/45 hover:bg-[#13203B]/65",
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
                </div>
              );
            })}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#13203B]/30 via-transparent to-[#13203B]/40" />
        </div>

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5">
          <div className="hidden rounded-2xl bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md px-4 py-2.5 sm:block">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#D2B07C]">{level ? level.name : "Whole building"}</p>
            <p className="dv-display text-base text-white sm:text-lg">{view ? view.title || view.label : level ? level.name : project.title}</p>
          </div>
          <div className="ml-auto flex flex-wrap items-start justify-end gap-2">
          {view && view.imageEvening && showPhoto && (
            <div role="radiogroup" aria-label="Lighting" className="pointer-events-auto flex rounded-full bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md p-1">
              {["day", "evening"].map((t) => (
                <button
                  key={t}
                  id={`${pid}-tod-${t}`}
                  type="button"
                  role="radio"
                  aria-checked={tod === t}
                  tabIndex={tod === t ? 0 : -1}
                  onClick={() => setTod(t)}
                  onKeyDown={(e) => rovingKey(e, ["day", "evening"], tod, setTod, (id) => `${pid}-tod-${id}`)}
                  className={cx(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A574] sm:px-3.5",
                    tod === t ? `${BRONZE_BG} text-white` : "text-white/80 hover:text-white"
                  )}
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                    {t === "day" ? (
                      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" /></g>
                    ) : (
                      <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                    )}
                  </svg>
                  {t === "day" ? "Day" : "Evening"}
                </button>
              ))}
            </div>
          )}
          <div role="radiogroup" aria-label="Presentation" className="pointer-events-auto flex rounded-full bg-[#0B1426]/70 shadow-[0_8px_24px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/10 backdrop-blur-md p-1">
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

        <div className={levels.length ? "lg:col-span-5" : "lg:col-span-8"}>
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

        {levels.length > 0 && (
          <div className="lg:col-span-4">
            <div className="dv-card rounded-2xl border border-[#13203B]/10 bg-white p-4">
              <KeyPlan project={project} levelId={levelId || levels[0].id} zoneIds={zoneIds} />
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
    <article id={project.id} aria-labelledby="experience-title" className="dv-swap scroll-mt-24">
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
            {project.location} · {project.year}
            {project.credit ? ` · ${project.credit}` : project.client.name ? " · Developed by " : ""}
            {!project.credit && project.client.name && <strong className="font-semibold text-[#13203B]">{project.client.name}</strong>}
          </p>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-4 inline-flex items-center gap-2 rounded-full border border-[#9E7B4F]/50 bg-white px-4 py-2 text-sm font-semibold text-[#13203B] transition-colors hover:border-[#9E7B4F] hover:bg-[#F7F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#6F7A55] shadow-[0_0_0_3px_rgba(111,122,85,.18)]" />
              Open the live demo
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">
                <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>

      {PROJECTS.length > 1 && (
        <div role="group" aria-label="Switch project" className="mt-6 flex flex-wrap gap-2">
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
        <div className="min-w-0 lg:col-span-4">
          <Eyebrow>Case study</Eyebrow>
          <p className="dv-display mt-4 text-2xl leading-snug text-[#13203B]">{project.tagline}</p>
          {project.client.name && (
            <div className="mt-6 rounded-2xl bg-[#13203B] p-5 text-[#F7F5F0]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#C9A574]">Developed by</p>
              <p className="dv-display mt-2 text-2xl">{project.client.name}</p>
              <p className="mt-1 text-xs text-[#C8CFDA]">{project.client.role}</p>
            </div>
          )}
        </div>
        <div className="min-w-0 lg:col-span-8">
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
                {project.units.length > 0 && (
                  <div className="dv-card mt-8 overflow-hidden rounded-2xl border border-[#13203B]/10 bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[34rem] text-left text-sm">
                        <caption className="sr-only">{`${project.title}: units and indicative figures`}</caption>
                        <thead>
                          <tr className="border-b border-[#9E7B4F]/30 bg-[#F7F5F0] text-[0.66rem] uppercase tracking-[0.16em] text-[#7C5F3A]">
                            <th scope="col" className="px-4 py-3 font-semibold">Unit</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Area</th>
                            <th scope="col" className="px-4 py-3 font-semibold">{project.unitExtraLabel || "Details"}</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Guide price</th>
                            {project.units.some((u) => u.yield) && <th scope="col" className="px-4 py-3 font-semibold">Est. gross yield</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {project.units.map((u) => (
                            <tr key={u.name} className="border-b border-[#13203B]/5 last:border-b-0">
                              <th scope="row" className="px-4 py-3 font-semibold text-[#13203B]">
                                {u.name}
                                {u.level && <span className="block text-xs font-normal text-[#55606E]">{u.level}</span>}
                              </th>
                              <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#2B3747]">{u.area}</td>
                              <td className="px-4 py-3 text-[#2B3747]">{u.extra}</td>
                              <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#2B3747]">{u.price}</td>
                              {project.units.some((x) => x.yield) && <td className="px-4 py-3 tabular-nums text-[#2B3747]">{u.yield || "—"}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {project.figuresNote && <p className="border-t border-[#13203B]/5 px-4 py-3 text-xs leading-relaxed text-[#55606E]">{project.figuresNote}</p>}
                  </div>
                )}
                {project.palettes.length > 0 && (
                  <div className="mt-8">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#7C5F3A]">Finish palettes in the demo</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {project.palettes.map((pl) => (
                        <li key={pl.name} className="inline-flex items-center gap-2 rounded-full border border-[#13203B]/12 bg-white py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-[#13203B]">
                          <span aria-hidden="true" className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${pl.colors[0]} 50%, ${pl.colors[1]} 50%)` }} />
                          {pl.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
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
 * 10. WORK INDEX (filterable; every card opens its building experience)
 * ------------------------------------------------------------------------- */
function ProjectCard({ project, index }) {
  const { activeId, openProject } = useProjects();
  const active = activeId === project.id;
  return (
    <Reveal delay={index * 80} as="li" className="list-none">
      <a
        href={`#${project.id}`}
        aria-current={active ? "true" : undefined}
        onClick={(e) => {
          e.preventDefault();
          openProject(project.id);
        }}
        className={cx(
          "dv-card group block h-full overflow-hidden rounded-[22px] border bg-white transition-[box-shadow,transform,border-color] duration-500 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
          active ? "border-[#13203B]/40" : "border-[#13203B]/10"
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <SafeImage
            src={project.cover}
            alt=""
            className="h-full w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
            fallback={<VillaArt mood="day" />}
          />
          <div className="absolute left-4 top-4 flex gap-2">
            {project.featured && (
              <span className="rounded-full bg-[#13203B] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#F7F5F0]">Flagship</span>
            )}
            {active && (
              <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#13203B]">Now viewing</span>
            )}
            {project.liveUrl && !active && (
              <span className="rounded-full bg-[#13203B]/80 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">Live demo</span>
            )}
          </div>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="dv-display text-2xl text-[#13203B]">{project.title}</h3>
              <p className="mt-1 text-sm text-[#55606E]">
                {project.location}
                {project.cardCredit ? ` · ${project.cardCredit}` : project.client && project.client.name ? ` · ${project.client.name}` : ""}
              </p>
            </div>
            <span className="text-sm text-[#7C5F3A]">{project.year}</span>
          </div>
          <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#55606E]">{project.summary}</p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#13203B]">
            Explore project
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
        </div>
      </a>
    </Reveal>
  );
}

function ComingSoonCard({ index }) {
  return (
    <Reveal delay={index * 80} as="li" className="list-none">
      <div className="relative flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-[22px] border border-dashed border-[#13203B]/20 bg-[#FFFFFF] p-6">
        <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(19,32,59,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(19,32,59,.05)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative">
          <span className="rounded-full border border-[#13203B]/15 bg-[#F7F5F0] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#7C5F3A]">In development</span>
        </div>
        <div className="relative">
          <p className="dv-display text-2xl text-[#13203B]">More case studies coming soon</p>
          <p className="mt-2 text-sm leading-relaxed text-[#55606E]">New residential and commercial showcases are in progress. Have a project that should be here?</p>
          <a href="#contact" className="mt-4 inline-flex text-sm font-semibold text-[#13203B] underline decoration-[#9E7B4F] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]">
            Talk to Deviro
          </a>
        </div>
      </div>
    </Reveal>
  );
}

function WorkIndex({ projects }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(projects.flatMap((p) => p.categories || [])))], [projects]);
  const [filter, setFilter] = useState("All");
  const visible = filter === "All" ? projects : projects.filter((p) => (p.categories || []).includes(filter));
  const slots = Math.max(0, UPCOMING_SLOTS);

  return (
    <div className="mt-28">
      <div className="flex flex-col gap-6 border-t border-[#13203B]/10 pt-12 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow>Project index</Eyebrow>
          <h3 className="dv-display mt-4 text-3xl text-[#13203B] sm:text-4xl">All work</h3>
        </div>
        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cx(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]",
                filter === c ? "border-[#13203B] bg-[#13203B] text-[#F7F5F0]" : "border-[#13203B]/15 text-[#13203B] hover:border-[#13203B]/40"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${visible.length} project${visible.length === 1 ? "" : "s"} shown`}</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
        {Array.from({ length: slots }).map((_, i) => (
          <ComingSoonCard key={`soon-${i}`} index={visible.length + i} />
        ))}
      </ul>
      <Reveal className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[22px] border border-dashed border-[#9E7B4F]/40 bg-white/60 px-6 py-5 sm:flex-row sm:items-center">
        <p className="text-sm text-[#55606E]">
          <span className="font-semibold text-[#13203B]">More case studies in development.</span> New residential and commercial showcases
          are in progress.
        </p>
        <a href="#contact" className="text-sm font-semibold text-[#13203B] underline decoration-[#9E7B4F] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E7B4F]">
          Talk to Deviro
        </a>
      </Reveal>
    </div>
  );
}

function Work() {
  const { activeId } = useProjects();
  const active = PROJECTS.find((p) => p.id === activeId) || PROJECTS[0];
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 bg-[#F7F5F0] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-14 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div id="work-title">
            <SectionHeading
              eyebrow="Featured work"
              title={
                <>
                  Homes people can <em className="italic text-[#9E7B4F]">walk through</em> online.
                </>
              }
            />
          </div>
          <Reveal delay={200} className="max-w-sm text-sm leading-relaxed text-[#55606E]">
            Move between renders and the building model, open each level in section, and focus a material to see where it is used.
          </Reveal>
        </div>
        <div id="experience" className="scroll-mt-24">
          {active && <CaseStudy key={active.id} project={active} />}
        </div>
        <WorkIndex projects={PROJECTS} />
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
                as Villa Elaia, and for developers and architects across Cyprus.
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
const PROJECT_TYPES = ["Interactive showcase", "3D / visualization", "Project or developer website", "Web app / custom software", "Not sure yet"];

function Contact() {
  const [copied, setCopied] = useState(null);
  const [form, setForm] = useState({ name: "", company: "", type: PROJECT_TYPES[0], message: "" });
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
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = mailto;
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
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p id="form-note" className="max-w-xs text-xs leading-relaxed text-[#AEB7C4]">
                  Opens your email app with this message ready to send. Nothing is stored on this site.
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
            Interactive architecture for off-plan real estate: browser-based 3D showcases, visualization and sales websites for developers
            and architects across Cyprus.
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
          <p>Villa Elaia is developed by ABH Group.</p>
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
    <div className="dv-root min-h-screen bg-[#F7F5F0] text-[#13203B] antialiased selection:bg-[#9E7B4F]/30">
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
