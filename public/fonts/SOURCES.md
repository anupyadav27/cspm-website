# Web fonts: sources and licences

Owner choice, 22 Dec 2026: Instrument Sans for all text, with IBM Plex Mono for code, labels and data.
Both faces are under the SIL Open Font License 1.1, and the licence text for each ships in this folder.
Budget (plan C-8): at most 3 files and 120 KB on first view. Total here: 2 files, 47,676 bytes.
Newsreader and Schibsted Grotesk (Field Ledger, 12 Dec 2026) were removed on 22 Dec 2026.

| File | Bytes | Face | Official source | Licence | What was done |
|---|---|---|---|---|---|
| `instrument-sans-latin.woff2` | 30,132 | Instrument Sans, variable, weight 400 to 700, width pinned at 100 | https://github.com/google/fonts, `ofl/instrumentsans/InstrumentSans[wdth,wght].ttf` (branch `main`, downloaded 22 Dec 2026, SHA-256 `b24f1812...33b1`) | OFL 1.1, `InstrumentSans-OFL.txt` (no Reserved Font Name) | Width pinned to 100, weight limited to 400 to 700 with `fonttools varLib.instancer`; Latin subset with `pyftsubset`; WOFF2. Preloaded. |
| `ibm-plex-mono-400-latin1.woff2` | 17,544 | IBM Plex Mono Regular, Latin-1 split | https://github.com/IBM/plex, `packages/plex-mono/fonts/split/woff2/IBMPlexMono-Regular-Latin1.woff2` (branch `master`) | OFL 1.1 with Reserved Font Name "Plex", `IBMPlexMono-OFL.txt` | **Unmodified.** IBM's own Latin-1 split file is used as published, because a subset made here would be a Modified Version and could not carry the reserved name "Plex". |

Latin subset: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC,
U+2122, U+2190-2193, U+2212, U+2215, U+FEFF, U+FFFD. Layout features kept: kern, liga, calt, ccmp, locl, mark, mkmk,
lnum, tnum, case.

The Arial-based fallback for Instrument Sans (in `src/styles.css`) was computed with fontTools: size-adjust is the
frequency-weighted average lowercase advance (web font / Arial), and the ascent and descent overrides are the hhea
metrics divided by size-adjust. The whitepapers in `public/whitepapers/` embed their own fonts and are not affected.
