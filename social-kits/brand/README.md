# Brand kit: the compass mark, and where each file goes

**Owner decision, 13 Dec 2026: the compass dial replaces the old "True North" star everywhere.**
The source of truth is the master logo pack,
`marketing/onam-assets/brand-rollout-2026-12/logo-pack/` (read its `BRAND-USAGE.md`). Do not redraw
the mark; copy it from the pack.

`src/*.svg` are the layouts of this kit's images. The logo inside each is copied from the pack. The
banners keep their earlier layout, copy and colours; only the logo changed.

## Logo colours (from the pack)

| Role | Light (paper or white ground) | Dark (night ground) |
|---|---|---|
| Mark | Teal `#0B5C63` | Teal on night `#7CC7C4` |
| Wordmark | Ink `#16191A` | Paper `#F6F4EF` |
| Ground | Paper `#F6F4EF` (or white) | Night `#121516` |

The banner text colours (`#082869` tagline, `#5C6B84` URL) are unchanged from the earlier kit and are
an open palette question for the owner.

## Upload map

| Platform | Avatar | Banner |
|---|---|---|
| LinkedIn company page | `avatar-blue-800.png` | `banner-linkedin-1128x191.png` |
| YouTube channel | `avatar-blue-800.png` | `banner-youtube-2560x1440.png` |
| X | `avatar-blue-400.png` | `banner-x-1500x500.png` |
| GitHub org | `avatar-blue-512.png` | n/a |
| Crunchbase | `avatar-blue-512.png` | n/a |
| G2 | `avatar-blue-512.png` | n/a |

The file names are kept so existing links and upload notes keep working. `avatar-blue-*` is now the
pack avatar (compass on paper, `social/onam-avatar-light-*`); it no longer has a blue ground.
`avatar-white-*` is the same composition on a white ground. Use one avatar on every profile:
consistency is what makes the Organization `sameAs` corroboration work.

## Files

| | |
|---|---|
| `avatar-blue-{400,512,800,1024}.png` | profile avatar (400 and 800 are the pack files; 512 and 1024 rendered from `src/avatar-blue-400.svg`) |
| `avatar-white-{400,800}.png` | same avatar on white |
| `banner-linkedin-1128x191.png` · `banner-x-1500x500.png` · `banner-youtube-2560x1440.png` | header images, rendered from `src/` with Plus Jakarta Sans loaded |
| `src/*.svg` | layouts; edit these, never the PNGs |
| `portal-kit/` | console hand-off (see its README) |
