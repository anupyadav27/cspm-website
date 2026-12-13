# Onam Security: portal brand kit (compass mark)

Hand-off for the Onam console (`cspm-portal` / `/ui` app). **Owner decision, 13 Dec 2026: the compass
dial replaces the old "True North" star everywhere.** Every file here is copied from the master logo pack
(`marketing/onam-assets/brand-rollout-2026-12/logo-pack/`); its `BRAND-USAGE.md` is the rule book.
File names are unchanged so existing imports keep working.

## The identity

- **Mark**: compass dial. Ring, four short ticks, one needle: north half solid, south half outlined.
  Teal `#0B5C63` on paper or white; teal on night `#7CC7C4` on dark grounds. Under 20 px use the small
  drawing (`OnamMark` switches automatically).
- **Lockup**: mark + "Onam" + small tracked "SECURITY", outlined to paths (Newsreader). Never set the
  wordmark in live type.
- The compass is the company's mark only. Onam AI keeps its own agent mark.

## Files

| File | Use | Pack source |
|---|---|---|
| `OnamLogo.tsx` | `<OnamLogo variant="dark"/>` for the console header, `<OnamMark/>` for icon-only spots. Zero dependencies | `svg/` |
| `logo-mark.svg` / `logo-mark-dark.svg` / `logo-mark-mono-white.svg` | vector mark: light / dark / single-colour white | `svg/onam-mark-{light,dark,white}.svg` |
| `lockup-light.svg` / `lockup-dark.svg` | Onam Security lockup, transparent | `svg/onam-security-lockup-{light,dark}.svg` |
| `lockup-light.png` / `lockup-dark.png` | 1000x200 renders on white / night | rendered from the lockup SVGs |
| `favicon.svg`, `favicon.ico` | portal favicon | `favicon/` |
| `apple-touch-icon.png` | 180x180 app icon | `favicon/apple-touch-icon.png` |
| `logo-512.png`, `logo-112.png` | square app icon on paper (manifest, admin metadata) | `favicon/icon-512.png`; 112 rendered from it |
| `logo-mark-512.png`, `logo-mark-dark-512.png` | transparent mark | `png/mark/onam-mark-{light,dark}-512.png` |
| `avatar-blue-400.png` | default org avatar (compass on paper; no longer blue) | `social/onam-avatar-light-400.png` |

## Implementation checklist for the portal

1. Favicon: ship `favicon.ico` and `favicon.svg` and link both
   (`<link rel="icon" href="/favicon.ico" sizes="48x48">`, then the SVG). The `.ico` is the only icon a
   browser gets on non-HTML routes.
2. Header / sidebar: `<OnamLogo variant="dark" />` on the dark console; collapsed sidebar
   `<OnamMark variant="dark" size={22} />`.
3. Login page: `lockup-dark.png` or the component.
4. PWA manifest: `logo-512.png` / `logo-112.png`, `theme_color: "#0B5C63"`.
5. Remove every old star asset (`#082869` / `#2563EB` four-point star).

## Rules (from the pack)

- Clear space on every side: one quarter of the mark's height.
- Minimum: mark 16 px (small drawing under 20 px); Onam Security lockup at a 28 px mark.
- Do not recolour, rotate, outline, add effects, or put the mark in a badge.
