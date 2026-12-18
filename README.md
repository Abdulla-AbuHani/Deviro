# Deviro: studio website

**`deviro-portfolio.html`** is the complete site in one file. Double-click it to open it in any browser. It needs no server, no build step and no internet: all CSS, JavaScript/React, fonts, renders and graphics are inside the file.

How it stays reliable on iPhone, Android and desktop:
- **Pre-rendered:** the whole page is already in the HTML. Where JavaScript can't run (for example the iPhone Files app preview), the full site still shows. Wherever scripts run, it becomes interactive.
- **No in-browser compiling:** the JavaScript is compiled ahead of time for Safari / iOS 14.5 and newer.
- **Errors are always shown:** any error appears on screen with its stack trace, never as a blank page. A crash in the 3D showcase is contained to that section.
- **Blocked browser features can't break it:** scroll animations, history, observers and smooth scrolling are all guarded.
- **Visible by default:** content never stays hidden waiting for an animation.
- **Older Safari:** the CSS avoids features older Safari can't read.

On iPhone, tapping the file in the Files app opens a preview without JavaScript. For the interactive showcase, open the file in a browser or host it on a web link.

Everything below is about the source (`Deviro.jsx`), for adding the site to a React project.

Single-file React + Tailwind CSS site (`Deviro.jsx`). It needs React 18+ and Tailwind v3 or v4, and has no other dependencies.

## Drop-in (Vite / Next.js)
1. Copy `Deviro.jsx` into your project (Next.js App Router: add `"use client";` as the first line).
2. Render `<DeviroSite />` as your page.
3. Make sure Tailwind scans the file (v3: add it to `content`; v4: it is picked up automatically).

## Images
`public/img/projects/villa-elaia/` contains your five renders, resized to 1920 px:
`01-arrival`, `02-living`, `03-pool`, `04-suite`, `05-roof`.
Each view in `PROJECTS[].views` points at one image. Hotspot `x` / `y` values are percentages of that 16:9 image.
The founder portrait (`public/img/studio/abdulla-abu-hani.jpg`) is optional and falls back to the Deviro mark.

## Building experience
- **Render** mode: the renders, with camera moves between views and clickable hotspots.
- **Model** mode: a 3D architectural model generated from `levels`. Picking a level lifts the floors above it and opens the active floor in section. Picking a material highlights where it is used.
- Views, levels, materials, hotspots, key plan and HUD are all in sync, and all read from the active project.
- If a view has no image, or its image fails to load, the stage switches to the model automatically.

## Linking to a project
Project cards, the hero button and the ABH Group partner button all call `openProject(id)`. That:
1. sets the active project,
2. smoothly scrolls to `#experience`,
3. moves keyboard focus to the project title,
4. updates the URL hash.

A link like `yoursite.com/#villa-elaia` opens straight into that project.

## Notes
- Motion uses one requestAnimationFrame scroll loop that only changes transform and clip-path, plus IntersectionObserver reveals. All of it is turned off under `prefers-reduced-motion`.
- The inquiry form composes a `mailto:` to info.deviro@gmail.com. Nothing is stored and there is no tracking.
- Fonts: the exported HTML embeds Cardo (as "Deviro Display") and DM Sans (as "Deviro Sans"). Both are open-source (SIL OFL). In a React project, load those fonts yourself, or the CSS falls back to system serif and sans fonts.
- The room layout in `levels` is illustrative (only the plot and footprint areas are real). Replace the zones once the drawings are final; the model and key plan update automatically.
