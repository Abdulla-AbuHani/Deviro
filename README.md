# Deviro: interactive architecture studio

Portfolio site of **Deviro**, an ABH Group company (Paphos, Cyprus). Browser-based 3D and interactive showcases for off-plan real estate.

The site is a single file, **`index.html`**, with everything inside it: styles, scripts, fonts and renders. It needs no build step and no other files.

## Projects
| Project | Live demo |
|---|---|
| Villa Elaia | https://abdulla-abuhani.github.io/Villa-Elaia/ |
| Kato Business Hub | https://abdulla-abuhani.github.io/Kato-Business-Hub/ |
| Kato Studio & Loft | https://abdulla-abuhani.github.io/Kato-Studio-Loft/ |

## Publishing on GitHub Pages
1. Put `index.html` (and `.nojekyll`) at the **root** of the repository.
2. Go to **Settings → Pages → Build and deployment**:
   - **Source:** *Deploy from a branch*
   - **Branch:** `main`, folder `/ (root)`
3. Save. After a minute or two the site is live at `https://<username>.github.io/<repository>/`.

GitHub Pages always serves `index.html` as the home page. Without one, it shows this README instead.

## Updating
The editable source is `Deviro.jsx` (React + Tailwind). It's kept outside this repository. Rebuild `index.html` from it, then replace the file here.

Contact: info.deviro@gmail.com
