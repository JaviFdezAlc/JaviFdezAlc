# Maintenance notes

Notes for regenerating this profile. Everything visible here (banner, cards, buttons, stack panel, `README.md`) and the three showcase repositories is **generated** by one script, so edit the source and rebuild instead of touching the SVGs.

## Rebuild

```bash
pnpm install          # first time only
pnpm build:assets     # profile assets, README.md and the showcases
```

`node scripts/build.js` rebuilds everything. Passing any flag other than `--showcases` skips the showcases and only rebuilds the profile.

The profile is written to this repository. Each showcase is written to a **sibling folder**, `../<id>-showcase` (for example `~/dev/roomie-showcase`), which is its own git repository: commit and push there separately.

## Where things live

| To change | Edit |
|---|---|
| Project cards (title, summary, status, stack) | `scripts/data.js` → `projects` |
| Section headings, stack panel, buttons | `scripts/data.js` → `headings`, `stackCategories`, `buttons` |
| Colours (light and dark) | `scripts/lib/tokens.js` |
| Banner, cards, README text and layout | `scripts/build.js` |
| Showcase content, diagrams and READMEs | `showcases/<id>.js` |
| Showcase hero and social preview | `scripts/showcases.js` |
| Diagram engine (nodes, arrows, sequence) | `scripts/lib/diagram.js` |
| Covers, screens and portrait | `src-assets/projects/<slug>/`, `src-assets/brand/` |
| Technology logos | `src-assets/logos/` (one SVG each, mapped in `scripts/lib/logos.js`) |

## Adding things

- **A technology:** drop its SVG in `src-assets/logos/`, map its name in `scripts/lib/logos.js`, then add it to a category in `stackCategories`.
- **A project:** add an entry to `projects`, copy its `cover.webp` (and screens) into `src-assets/projects/<slug>/`, rebuild. For a private project with a showcase, add `showcases/<id>.js` and register it at the bottom of `scripts/build.js`.
- **A change in the portfolio's copy:** the cards mirror `javifdezalc.dev`. When a project's status or wording changes there, change it in `scripts/data.js` too.

## Things to remember

- GitHub renders the SVGs in a README as plain images, so **no web fonts load**. All text is converted to outlines from the portfolio's own font files (`scripts/fonts/`). Never switch to `<text>` elements.
- Light and dark variants are paired with `<picture>` and `prefers-color-scheme`. Every asset exists twice (`-light.svg`, `-dark.svg`).
- Images are embedded as base64 WebP, which makes each SVG 90–200 KB. That is intended: it keeps the SVGs self-contained.
- The social preview PNGs (`docs/social-preview.png` in each showcase) are not picked up by GitHub on their own: upload them in the repository's *Settings → Social preview*.
- GitHub caches images aggressively. After a push, force-reload to see the new version.
- Keep these repositories public-safe: no code from private projects, no secrets, no addresses and no screenshots with personal data. Check the generated output before pushing.
