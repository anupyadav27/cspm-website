# Web fonts: sources and licences

Self-hosted for the Field Ledger identity (website rebuild phase 0, 12 Dec 2026, EXEC-TASK-25c7248585).
All three faces are under the SIL Open Font License 1.1; the licence text for each ships in this folder.
Budget (plan C-8): at most 3 files and 120 KB on first view. Total here: 3 files, 95,388 bytes.

| File | Bytes | Face | Official source (downloaded 12 Dec 2026) | Licence | What was done |
|---|---|---|---|---|---|
| `schibsted-grotesk-latin.woff2` | 40,244 | Schibsted Grotesk, variable, weight 400 to 700 | https://github.com/schibsted/schibsted-grotesk, `fonts/variable/SchibstedGrotesk[wght].ttf` (branch `main`, SHA-256 `6ceeadf6...823d`) | OFL 1.1, `SchibstedGrotesk-OFL.txt` (no Reserved Font Name) | Weight axis limited to 400 to 700 with `fonttools varLib.instancer`; Latin subset with `pyftsubset`; WOFF2. Preloaded. |
| `newsreader-display-latin.woff2` | 37,600 | Newsreader, variable, weight 500 to 600, optical size fixed at 36 | https://github.com/productiontype/Newsreader, `fonts/variable/ttf/Newsreader[opsz,wght].ttf` (branch `master`, SHA-256 `8a08d13f...d7c1`) | OFL 1.1, `Newsreader-OFL.txt` (no Reserved Font Name) | Optical-size axis pinned to 36 and weight limited to 500 to 600 (the full opsz range was 64.7 KB and put the set at 122 KB, over budget); Latin subset; WOFF2. |
| `ibm-plex-mono-400-latin1.woff2` | 17,544 | IBM Plex Mono Regular, Latin-1 split | https://github.com/IBM/plex, `packages/plex-mono/fonts/split/woff2/IBMPlexMono-Regular-Latin1.woff2` (branch `master`) | OFL 1.1 with Reserved Font Name "Plex", `IBMPlexMono-OFL.txt` | **Unmodified.** IBM's own Latin-1 split file is used as published, because a subset made here would be a Modified Version and could not carry the reserved name "Plex". |

Latin subset used for the two subset files: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC,
U+2000-206F, U+2074, U+20AC, U+2122, U+2190-2193, U+2212, U+2215, U+FEFF, U+FFFD. Layout features kept: kern, liga,
calt, ccmp, locl, mark, mkmk, lnum, tnum, case.

Metric-matched fallbacks (in `src/styles.css`) were computed with fontTools from these files against Georgia, Arial
and Courier New. Tools and the measurement script: `marketing/onam-assets/website-redesign-2026-12/reviews/phase0/tools/`.
