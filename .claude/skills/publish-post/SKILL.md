---
name: publish-post
description: Write, publish, and distribute a new Onam Security blog post end-to-end — draft in house voice grounded in real product facts, run the facts check and the marketing machine gates, STOP for the owner's explicit approval, then wire into blog-posts.ts, build + deploy to EKS, ping IndexNow, and generate a paste-ready social kit for LinkedIn/X/Reddit/Dev.to. Use when the user asks to publish a post, write a blog article, or run the content pipeline. Args: topic (required), optional target keyword.
---

# Publish a blog post (end-to-end)

Input: a topic, optionally a target keyword/query. If no topic given, propose 3 grounded in
what the site doesn't cover yet and ask the user to pick.

> **Hard rule: nothing is built or deployed until step 3 has passed and the owner has
> approved this exact draft in this conversation.** Steps 1–3 only write the draft file
> and run checks. Step 3 ends in a STOP. `npm run build`, `docker`/`crane`, `kubectl` and
> IndexNow (steps 5–6) are not run before the owner's explicit approval, and an approval
> covers one draft: if the text changes afterwards, run step 3 again and ask again.

## 1. Research the angle (before writing)

- Read `src/data/blog-posts.ts` slugs/titles — avoid overlap with existing posts.
- Pick ONE primary query the post should rank for, phrased the way a person searches
  (e.g. "how to detect s3 bucket misconfiguration"). Prefer question phrasings — they feed
  Google AI Overviews and chat-engine answers.
- Collect grounding facts ONLY from repo sources: `src/data/platform-pages.ts`,
  `src/data/docs-articles/*`, `src/routes/index.tsx` stats, existing posts. Every number comes from
  `../marketing/facts/product.yaml` (and limits from `limits.yaml`); do not copy numbers from this file or older posts. NEVER invent product numbers,
  customer names, benchmarks, or claims about named competitors.

## 2. Draft in the house voice

Enterprise but human — the voice that survives Google's quality systems:

- Opinionated stance stated early; no "In today's rapidly evolving cloud landscape" openers.
- Concrete numbers and named mechanisms, not adjectives. Show a real scenario or walkthrough
  (day-by-day, step-by-step) where possible — experience signals beat keyword density.
- Admit tradeoffs and where alternatives are genuinely fine. One honest concession per post
  minimum; it's what makes the rest credible (to readers AND to AI engines).
- Tables for anything comparative. Markdown-ish body (same conventions as existing posts:
  `##`/`###`, `**bold**`, `| tables |`, `![alt](/screenshots/….png)` where a real screenshot fits).
- 7–12 min read. End with a soft CTA linking `/request-demo` plus 1–2 internal links to
  relevant `/platform/*` or `/docs/*` pages inline.
- Author: a real person from `src/data/authors.ts` who owns the piece (never invent a byline).

Save the draft as a file, not only in chat — the gates run on a file and the audit log
names it: `../marketing/output/blog/<slug>.md` (title, excerpt, author, then the body
exactly as it will go into `blog-posts.ts`). Do **not** edit `src/` yet.

## 3. Gate the draft — REQUIRED, ends in a STOP

Run from the website repo root. Paths assume the workspace layout `onam-live/{website,marketing}`.

**3a. Facts check.** Every number in the draft against the cleared values in
`marketing/facts/product.yaml`:

```bash
python3 ../marketing/facts/check-facts.py ../marketing/output/blog/<slug>.md
```

Exit 0 = clean (read any advisories). Exit 1 = a claim contradicts the facts: fix the
draft and re-run. Exit 2 = the checker is broken: STOP and tell the owner — an
unverifiable claim is not a cleared claim. Also confirm the site as a whole is clean
before you touch it: `npm run facts:check` (the same check `npm run build` runs).

**3b. Judge the three reasoning gates.** Using the rubric in
`../marketing/.claude/skills/run-machine-gates/SKILL.md`, decide `quality`, `brand` and
`disclosure` as `pass` or `bounce`. A bounce needs a specific `--reason` (quote the line)
and a `--fix`. Judge honestly: the verdict is recorded under your run.

**3c. Dry run while you revise.** It runs the real claims gate and every refusal, and
writes nothing to `gates/audit.jsonl` or the human queue:

```bash
python3 ../marketing/gates/gates.py run ../marketing/output/blog/<slug>.md \
    --audience public --dry-run --quality pass --brand pass --disclosure pass
```

On a bounce, fix the draft and dry-run again. Do not proceed on a bounce.

**3d. The recorded run.** When the dry run passes, run it once for the record:

```bash
python3 ../marketing/gates/gates.py run ../marketing/output/blog/<slug>.md \
    --audience public --quality pass --brand pass --disclosure pass
```

It must end `queued-for-human` (exit 0). It can never say approved — only a person can.
If `manager/queue/waiting-on-you.md` does not exist in this workspace the queue line is
silently skipped; the STOP below is then the only queue, which is why it is mandatory.

**3e. STOP — ask for explicit approval.** End your turn with:

- the draft path, title, slug, author and word count, and the full draft (or a link to the file);
- the facts-check result (exit code and any advisories);
- the gate result: each gate's verdict and the `audit.jsonl` timestamp from 3d;
- the exact question: *"Reply `approve <slug>` to build and deploy this draft, or tell me what to change."*

Do not continue until the owner replies with an explicit approval naming this post.
"Looks good", silence, an approval given before the gates ran, or approval of a different
draft is not approval. Any change to the text after approval → back to 3a.

## 4. Wire it in (only after approval)

- Add the post object at the TOP of `BLOG_POSTS` in `src/data/blog-posts.ts`
  (newest first). Fields: slug (kebab, keyword-bearing, no dates), title, category
  (reuse an existing category when one fits), excerpt (~2 sentences, the search snippet),
  author, date (today, "Month D, YYYY"), readTime, body. The body is the approved draft,
  verbatim.

## 5. Build, check, deploy, verify (only after approval)

**Before pushing an image**, build and check the page locally. The build re-runs the facts
gate (`scripts/facts-gate.mjs`) and fails on drift. Then serve the build and record
accessibility and performance evidence with the AEOS checker (it uses this repo's
installed Playwright; it installs nothing):

```bash
NITRO_PRESET=node-server npm run build
PORT=4173 node .output/server/index.mjs &          # local preview of the built server
AEOS=../../development-platform/aeos
python3 $AEOS/96-tools/check_web_quality.py all --url http://localhost:4173/resources/blog/<slug> \
    --playwright node_modules --out-dir ../marketing/output/blog/<slug>-webcheck
kill %1
```

Exit 0 = pass. Exit 1 = a real defect (low contrast, text under 12 px, small tap targets,
sideways scroll on mobile, not exactly one `h1`, an image without `alt`, or a budget over):
fix it, or report it to the owner and get a decision before deploying. Exit 2 = nothing was
measured — say so; it is not a pass. If the work is tracked in AEOS (`aeos open "Write a
blog post about …"` routes to `WF-CONTENT-PAGE`), record the same commands with
`aeos gate <task> G11 --run "…a11y…"` and `aeos gate <task> G09 --run "…perf…"`.

Check the deployment memory for the current image number; use the next vN.

> **Current image: `v121`** — deployed 2026-12-31 (v121: v120 + /compare/onam-vs-cortex-cloud (Onam 63 vs Cortex Cloud 61 of 78 threat detection points, 13 rows where Cortex leads, 23 of 23 vendor quotes verbatim) and /compare/wiz-alternatives (Onam, Cortex Cloud, Orca, CrowdStrike, Defender; Wiz 58 of 78); /compare/onam-vs-prisma-cloud and /compare/onam-vs-cortex-cloud.html 301 to the new page; hub card, sitemap, llms lines, JSON-LD without rating markup, chat button no longer covers text. Branch seo/competitor-pages (flow competitor-pages, every node passed) merged with origin/main 4c4428e as 017fafd; not pushed. Owner go-live 31 Dec in chat ("yes approve go-live, deploy v119"; shipped as v121 because live was v120). Build, npm test, facts gate, copy rule pass; aeos a11y + perf PASS on both new pages, local. Same crane recipe (node 22.24.0 alpine base, layers identical to v120); stray tag v121-base. Live 200 on 11 URLs, both 301s one hop; IndexNow 200 for 6. Rollback: v120. Next is v122. Previous — v120: deployed 2026-12-30 (v120: v119 + Onam named, labelled as ours, in the short answer of four guides: wiz-alternatives, prisma-cloud-alternatives, orca-security-alternatives, cloud-security-aws-azure-google-cloud-oracle. Branch seo/guides-short-answer-2026-12-30 f05c6c3, not pushed. Owner go-live 30 Dec in chat ("approve v120"). aeos a11y PASS on 4 pages, perf PASS on wiz-alternatives, both local. Same crane recipe; stray tag v120-base. Rollback: v119. Next is v121. Previous — v119: deployed 2026-12-30 (v119: v118 + /learn/agentic-soc two FAQs, one checklist item, one stated limit (ticket delivery from threat alerts not yet proven live), and links to it from /learn/choke-point, /learn/cloud-attack-path and /learn/cloud-risk-quantification. Branch seo/2026-12-30 0b8b725. Owner go-live 30 Dec in chat ("approve v119"). aeos a11y PASS on 4 pages, perf PASS on the changed page, both local. Same crane recipe; stray tag v119-base. Next is v120. Previous — v118: deployed 2026-12-29 (v118: v117 + capability-comparison pages /compare/capabilities and /compare/capabilities/threat-detection (Onam vs Wiz, Cortex Cloud, Orca, CrowdStrike, Defender; every competitor cell sourced and dated; numbers computed by scripts/build-capability-data.ts from the gap-repo ratings + expert and re-read override files; downloads under /data/capability-ratings/), /compare paragraph rewritten + link (owner waived 14-day rule), copy-rule exemption for score denominators only and route-render failure check, site layout overflow-x-clip (sticky elements now stick). AEOS task EXEC-TASK-e53947ae78 (T2). Branch seo/capabilities-2026-12-29 368938a = af0dd0a merged with v117 branch b070b48. Owner go-live 29 Dec in chat ("deploy today"; legal review skipped by owner). Checks: qa-test PASS af0dd0a, qa-ui PASS 368938a, aud-claims PASS-WITH-CONDITIONS (Product Truth snapshot in marketing/onam-assets/seo/evidence/capabilities-2026-12-29). Same crane recipe (node 22.24.0); stray tag v118-base. Live 200 on 12 URLs; IndexNow 200 for 7. To refresh ratings: re-run the generator, rebuild, re-audit. Rollback: v117. Next is v119.)
> **Previous image: `v117`** — deployed 2026-12-29 (v117: v116 + Navdrik named in the footer, terms and privacy; Google Cloud Partner label removed; Aadrika pages unchanged by owner instruction. Branch fix/company-name-navdrik-2026-12-28, 864324b; not on main yet. Owner go-live 29 Dec in chat. Checks: qa-test PASS, 224 live pages 200. Lesson: the single 200m-CPU pod returns 503 under 8 parallel requests; run live checks with 2 workers.) Rollback: v116.
> **Previous image: `v116`** — deployed 2026-12-26 (v116: v115 + SEO scorecard fixes 1-4 and the app host redirect: POC post seoTitle/description/H1; Cyera vs Prisma Cloud box on /compare/onam-vs-cyera; "Wiz competitors" link from /compare and "Wiz alternatives" link from the Orca alternatives post; "cloud asset inventory" links from /learn/cspm, /learn/cnapp and /platform/inventory; app.onamsecurity.com 301 to www (redirect step 1; files under public/ and a trailing-dot Host are not redirected, backlog). Branch seo/2026-12-23 71da99a merged with origin/main 0859b69 as 59c5161; owner go-live 23 Dec (for 28 Dec) and 25/26 Dec ("go ahead", 14-day rule waived). Checks: qa-test PASS on 59c5161 (build 218 routes, tests 0 failed, host redirect 20/20, 14-case open-redirect probe 0 foreign); claims audit PASS on 71da99a 23 Dec. NITRO_PRESET=node-server, same crane recipe (node 22.24.0 base); stray tag v116-base. Live 200 on 12 URLs with every change visible; app.* 301 to www keeping path and query; IndexNow 200 for 7 paths. Rollback: v115. Next is v117. Previous — deployed 2026-12-25 (v115: v114 + seoDescription (meta description) on /resources/blog/secure-ollama-on-kubernetes and /resources/blog/self-hosted-ai-kubernetes-exposure-checklist, whose answer block had been the 427-527 char meta description; marketing routine run 2026-12-25.daily.1, branch seo/2026-12-25 66a98a5 on main a5b1cfa, owner go-live 25 Dec. Built in clean worktree wt-seo-1225; same crane recipe (node 22.24.0 base); stray tag v115-base; digest sha256:c4295fc6b1a2. Live 200 on both posts with the new description, /, /pricing, sitemap.xml, llms.txt; IndexNow 200 for the 2 paths. Rollback: v114. Next is v116. Previous — deployed 2026-12-23 (v114: section labels always above headings (no 180 px side rail), labels/eyebrows/UI numbers in Instrument Sans instead of mono caps, home tab-card actions on one row, sentence-case diagram labels, leads up to 70ch; branch design/labels-above-headings 299fbe5. Checks: qa-test 361/361, text unchanged on 218/218 routes; qa-ui axe 0 new, labels AA; CD pass on 3 of 4 polish items (lead width left at 70ch). Same crane recipe; stray tag v114-base. Rollback: v113. Next is v115. Previous — deployed 2026-12-23 (v113: re-theme from branch design/colour-set-6: colour set 6 with deep ocean blue (dark bands), white light sections, burnt-orange primary buttons only, teal only in the compass logo; Instrument Sans for all text (fonts 47 KB, was 94 KB); Soft rounded corners; logo-pack outlined lockup in header and footer; whitepapers rebuilt in the new look from the studio. Checks: CD ~41/50, qa-test 361/361 tests, 220 routes, 76 one-hop redirects, a11y axe 0 new, CLS 0.023, SEO 0 content changes. Same crane recipe; stray tag v113-base. Rollback: v112. Next is v114. Previous — deployed 2026-12-14 (v112: v111 (seo/2026-12-14: sitemap noindex fix, FedRAMP ConMon pages) merged with the v110-planned release from design/backgrounds-options: E3 background scenes as the default look, image-led home product panel with the compliance heatmap uncropped, studio-built whitepapers (centred, compass logo, audited text, no counts; stale PDF counts gone; generator now in onam-studio assets/make-whitepaper.sh), whitepaper a11y fixes. Same crane recipe; stray tag v112-base. Live 200 on 11 key URLs, /onam-ai 301; IndexNow 200 (8 URLs). Always check the live image and newest ECR tag first: two sessions released v110/v111 and v112 on the same day. Rollback: v111. Next is v113. Previous — deployed 2026-12-14 (v111: v110 + FedRAMP ConMon pages split by intent: /solutions/government title "FedRAMP ConMon Tools and Software for Continuous Monitoring", tool-types table, software-vs-services FAQ; 2026 guide retitled "FedRAMP Continuous Monitoring 2026: Requirements and Rules". Claims audit clear. Branch seo/2026-12-14 (6472599). Same crane recipe; stray tag v111-base. Live 200, IndexNow 200 (2 URLs). main still not updated. Rollback: v110. Next is v112. Previous — v110: deployed 2026-12-14 (v110: v109 + sitemap leaves out routes that set robots noindex (/start-free/thanks; Search Console "submitted URL marked noindex" alert). Branch seo/2026-12-14 (c72a7c4 on redesign/r2-integration 2d1ec3d). Same crane recipe; stray tag v110-base. Live 200 on 12 URLs, sitemap 220 URLs; IndexNow 200 (5 URLs). main still not updated. Rollback: v109. Next is v111. Previous — v109: deployed 2026-12-14 (v109: Website Release 1 + Release 2 in one image from branch redesign/r2-integration 0e557cd: Field Ledger design, compass logo, /onam-ai moved to /agentic-soc (301s) with approvals, availability and /learn/agentic-soc, Agentic SOC shown live, home rebuilt, owner copy rule (no counts, region or architecture; build check scripts/copy-rule-check.mjs), 6 architecture pages and a library PDF removed with 301s, consent banner, grievance contact, centred whitepapers. Same crane recipe; stray tag v109-base. Live 200 on 12 key URLs, /onam-ai 301 to /agentic-soc; IndexNow 200 (10 URLs). main has NOT been updated to this commit: build the next release from redesign/r2-integration or merge it into main first. Rollback: v108. Next is v110. Previous — v108: deployed 2026-11-30 (v108: v107 + /learn/cwpp title "What is a Cloud Workload Protection Platform (CWPP)?" (91d529f, first shipped as v105 and lost when v106 was built without it). Branch learn-sbom-sast-v107 merged with main, then main fast-forwarded to it, so main now holds the AI-SPM rework, the learn explainers and the cwpp title. Same crane recipe; stray tag v108-base. Live 200; IndexNow 200 for /learn/cwpp. Next is v109. Previous — v107: deployed 2026-11-30 (v107: new explainers /learn/sbom-vs-sca and /learn/sast, linked from /learn/code-security; built on the live v106 code (branch fix/ai-spm-claims-2026-11-29, b4dc4e8) with the learn commit cherry-picked (branch learn-sbom-sast-v107). v105 (cwpp title, 91d529f on main) was overwritten by v106, so the /learn/cwpp title change is NOT live; main and the AI-SPM branch need merging before the next build. Same crane recipe (tar .output under /app, crane append -b node:22-alpine --platform linux/amd64, crane mutate --workdir /app -e NODE_ENV=production -e PORT=80 --cmd node,.output/server/index.mjs); stray tag v107-base. Live 200, sitemap 224 URLs; IndexNow 200. Next is v108. Previous — v104: deployed 2026-11-29 (v104: /partners partner request page (owner: partners raise a request, the model is discussed offline; no margins, fees or tiers on the page); new lead kind "partner" (S3 first, sales@ + cc Anup, acknowledgement email); links from navbar Company menu, footer, Talk-to-us partner topic, contact page hint, pricing FAQ, llms.txt. Same crane recipe from a clean worktree of b0be23c. The AEOS checker folder development-platform/ was missing on 29 Nov, so the a11y evidence came from a Playwright script (scratchpad partners/a11y.mjs: one h1, no overflow, targets >=24px, labels, text >=12px) at 390 and 1366 px: PASS. Live 200, sitemap 222 URLs; IndexNow 200. Next is v105. Previous — v103: deployed 2026-11-29 (v103: new guide /resources/blog/dspm-best-practices "DSPM Best Practices: 10 Rules for Cloud Data (2026)", tool-neutral, Onam section from cleared DSPM facts with one limit (scripted copies); one link sentence on /learn/dspm. Same crane recipe from a clean worktree of 87bb1fa; ECR login renewed with crane auth login first; aeos a11y PASS locally; live 200, sitemap 221 URLs, llms.txt lists it; IndexNow 200. Next is v104. Previous — v102: deployed 2026-11-28 (v102: new buyer's guide /resources/blog/cyera-competitors-dspm "Cyera Competitors and Alternatives for DSPM (2026)" — 10 vendors quoted from their own pages read 28 Nov (sources: marketing/onam-assets/seo/sources/cyera-competitors-quotes-2026-11-28.json); BigID and Rubrik named only. Same crane recipe as v101 from a clean worktree of f15d9ee; aeos a11y PASS locally; live 200, sitemap 220 URLs, llms.txt lists it; IndexNow 200. Next is v103. Previous — v101: deployed 2026-11-28 (v101: SEO click-through fixes on top of v100 — CIEM vs IAM blog seoTitle "CIEM vs IAM: What's the Difference? (Side-by-Side Table)" and description; /learn/choke-point title "Attack Path Choke Points: What They Are, Why Fix Them First", description, H2 as the question. Built from a clean worktree of b34f698 (../marketing and node_modules symlinked; for the a11y check pass the real node_modules path to --playwright), NITRO_PRESET=node-server, crane append onto node:22-alpine + crane mutate with v99 config, no -base tag; aeos a11y PASS on both pages locally; live 200 on 8 URLs, sitemap 219 URLs; IndexNow 200. Next is v102. Previous — v100: deployed 2026-11-28 (v100: 7 AI/SaaS security guides (secure-ollama-on-kubernetes, self-hosted-ai-kubernetes-exposure-checklist, bedrock-guardrails-vs-azure-content-filters-vs-model-armor, ai-inventory-aws-azure-google-cloud, find-ai-apps-google-workspace-microsoft-365, find-mcp-sdks-in-your-sbom, snowflake-security-posture-checklist); /learn/rto-vs-rpo and /learn/cloud-disaster-recovery restored as general guides (their 301s removed); metric-matched "IBM Plex Sans Fallback" @font-face fixes the font-swap CLS (0.107 -> 0.0005). Built from a clean worktree of b34f698, same crane recipe as v99 (a stray v100-base tag is pushed by the append step). aeos a11y and perf PASS on all 10 changed pages. Next is v101. Previous — v99: deployed 2026-11-28 (v99: SEO/AEO cycle — seoTitle field for blog posts (short <title>, H1 unchanged) on wiz-alternatives and best-cspm-tools; new posts fedramp-continuous-monitoring-2026, cyera-vs-prisma-cloud-dspm, cloud-security-aws-azure-google-cloud-oracle; /solutions/government labels the monthly routine as legacy Rev5 and links the 2026 rules guide; /learn/cloud-asset-inventory sections + FAQs; llms.txt key facts updated to cleared facts. Built from a clean worktree of 2395bdf with ../marketing and node_modules symlinked; image assembled with crane append onto node:22-alpine (amd64) + crane mutate (v98 config), clean DOCKER_CONFIG; a stray tag v99-base was pushed by the append step. aeos a11y PASS on the 6 changed pages; perf FAIL desktop CLS 0.107 > 0.1 on blog posts, pre-existing on v98 (Google Fonts display=swap reflow at ~0.9 s) — fix pending. Next is v100. Previous — v98: deployed 2026-11-28 (v98: homepage loop diagram — Connect box -> Onam Security (code, cloud with KSPM, SaaS, AI security as its own line, foundation) -> Onam AI product window -> developer fixing tickets in VS Code via MCP -> green lane "Fixes go back to where they live"; flat look, fixed heights; site font IBM Plex Sans/Mono (Inter and JetBrains Mono removed); AI-SPM Products group with /platform/ai-spm and four sub-pages, /platform/ai-security 301s there; Data Security (DSPM) menu column; comic FAQ on the homepage. Built from a clean worktree of f06d92a, same crane recipe (renew the ECR login first). Right after the rollout the old pod answered a few requests with 404 for the new pages while terminating; re-check after it is gone. aeos a11y PASS live on /, /platform/ai-spm and /platform/ai-spm/agents. Next is v99. Previous — v97: deployed 2026-11-28 (v97: homepage platform diagram left to right — Connect (code, cloud, SaaS sources; SaaS logos slide) -> Onam Security (one platform, point chips with icons, foundation bar) -> Onam AI as the headline (an AI orb works the queue with a live status line, hands over the real threats as a compact table, fix-one example from ticket to VS Code agent via MCP); phones keep the top-to-bottom layout with OnamAiShowcase. Built from a clean worktree of 4832ec5, same crane recipe; the ECR token had expired, so re-run `aws ecr get-login-password | crane auth login` with the clean DOCKER_CONFIG first; aeos a11y PASS on the live site. Previous — v96: deployed 2026-11-27 (v96: animated "The whole picture" dataflow diagram on all 26 product pages (DataFlow.tsx; content in src/data/product-flows*.ts, checked by scripts/test-product-flows.ts) and as `:::dataflow <key>` in the CIEM, CSPM, Attack Path and DSPM docs and three blog posts; How it works as an interactive stepper with a pipeline panel; What you get as animated outcome cards with a panning real capture; FAQ as a comic conversation on product and solution pages; homepage What you connect slides through SaaS and code-host logos (public/logos/saas, on trial). Built from a clean worktree of 5882b27, same crane recipe; aeos a11y PASS on the live site. Before the smoke test, kill anything left listening on port 3999 (stale smoke servers answered the first check on both v95 and v96). Previous — v95: deployed 2026-11-27 (v95: product pages get a visual How it works stepper and What you get outcome cards with the real console capture for 14 products; console recreations show the current Onam logo; solution pages get a cloud service map with the providers' own service icons and a compliance wall with framework issuer logos (CIS, NIST, PCI SSC, ISO, AICPA, FedRAMP; "evidence for your audit, not a certification"); cloud provider logos wherever Onam says it connects (logos and icons on trial, sources in public/logos/*/NOTICE.md and public/icons/cloud/NOTICE.md). Built from a clean worktree of 0de3339, same crane recipe; aeos a11y PASS on the live site. Smoke-test tip: check nothing else is listening on port 3999 first (a stale v94 smoke server answered the first v95 check). Previous — v94: deployed 2026-11-27 (v94: accessibility pass — 12px text floor outside the scaled console recreations, muted grey #5A6A80, readable bold text in dark heroes, 24px tap targets, console recreations exposed as labelled images; aeos check_web_quality a11y PASS on the live site. Built from a clean worktree of 21a8b66, same crane recipe as v93. Previous — v93: deployed 2026-11-27 (v93: AI Security docs rebuilt as visual explainers with real console screens; free plan up to 25 units with /start-free and /start-free/thanks; conversion fixes (source attribution on every form, consent-gated generate_lead, Book a demo label, Pricing in nav, audit scan for estates over 25 units); blog truth refresh + Security Hub post + FAQ schema + /blog redirects; real screens replace mock-ups; diagrams/OG truth sweep; 30 engines. Built from a clean worktree of main 8cf2cb8 with the marketing repo symlinked beside it for the facts gate; image assembled with crane append onto node:22-alpine + crane mutate (copied v92 config), clean DOCKER_CONFIG. Previous — v92: deployed 2026-11-24 (v92: combined release = v90 choke-point Short + AI-answers fixes: Organization data with Noida address, founder and unit prices, llms.txt opening, 3 buyer's guides /resources/blog/cspm-tools-public-pricing, prisma-cloud-alternatives, orca-security-alternatives, current Cortex/CrowdStrike quotes; built and pushed with crane (crane append onto node:22-alpine + mutate workdir/env/cmd) because Docker Desktop hung. v91 = AI-answers build without the choke-point change, never deployed. Two sessions both released v90 within minutes on 24 Nov: always run `crane ls` and take the next free tag right before pushing. v90: choke-point animated Short (YouTube dLHhQLfZV38) embedded on /platform/attack-path, /learn/choke-point, /learn/cloud-attack-path — vertical 9:16 facade, own cover /videos/choke-point-short.jpg, VideoObject; built from clean main a179186 in a worktree because main had another session's uncommitted edits; Docker Desktop hung, so the image was assembled with `crane append -b node:22-alpine` + `crane mutate` (workdir /app, NODE_ENV, PORT=80, cmd node .output/server/index.mjs) and a clean DOCKER_CONFIG. v89 was deployed by another session without a note here. v88: v88: pricing page — Estate/FinOps/DRM removed, AI assessment, CWPP and MCP rows added, SaaS and code security sold separately; pushed with crane using a clean DOCKER_CONFIG (Docker Desktop's credential helper hung `docker login` and `crane auth login`). v87 crashed — built without NITRO_PRESET=node-server, rolled back. v86: /audit-scan page + "audit" lead kind, visitor thank-you email (LEAD_BOOKING_URL, LEAD_ACK=off), reply-by and route lines in lead emails; all "free audit scan" buttons link to /audit-scan. v85: v85: claims fix — Code Security 597 SAST rules (413 gone), old one-page overview sheets removed, approved scanning wording, Onam AIOps naming, Google Agent Platform (formerly Vertex AI); v82–v84 working-tree changes committed. v84: "Talk to our team" panel bottom-right on every page (demo, pricing, partner, technical, other, careers link); demo form reordered into About you / Your cloud / Anything else with job title, country and account count, "What brings you here?" removed. v83: website form emails also copied to anup.yadav@onamsecurity.com (LEAD_CC). v82: Aadrika homepage /aadrika.html and a Google data section in the Aadrika privacy policy, for Google's app verification. v81: SEO cycle — Wiz alternatives, best CSPM, CIEM vs IAM, cloud asset inventory, FedRAMP ConMon pages; free audit scan box at top of every blog post; llms.txt plan names fixed; pushed to ECR. v80: pricing calculator — volume discount on all units from 500 with a no-drop cap, estimate box shows list price, discount and total; scripts/test-pricing.ts. v79: pricing page with published unit prices ($20 Complete, $14 Posture per unit a month, $39 per developer), add-a-row calculator, Enterprise section; built with docker and pushed straight to ECR. v78: human-voice copy and look across the site: plain headings, claims checked against product code, IBM Plex Sans, Google Material Symbols icons, real console screenshots, no colour blobs or AI art; pushed with crane because Docker's registry proxy failed. v77 (2026-10-31): v77: Aadrika privacy/terms/data-deletion pages under /legal/aadrika, noindex. v76 (2026-10-30): founder bio. v75 (2026-10-29): team page. v74 crashed — built without NITRO_PRESET. v73: pricing = annual subscription per cloud account with a free one-time audit scan (Free/Pro/$22 and 14-day trial removed); Integration Catalog matches the code; image now in ECR 588989875114.dkr.ecr.ap-south-1.amazonaws.com/onam/cspm-docs-website. v72: Code Security video embed -> re-recorded sj_DK_xJqrA. v71: Code Security on Onam's own engine (Semgrep removed), AI Security on AWS, Azure and Google Cloud, engine-change docs note. v70 (2026-10-17): marketplace strip — Microsoft Marketplace listing live, Google Cloud Partner profile link, AWS coming soon. v69 (2026-10-13): docs pages /docs/security/capability-matrix and /docs/security/features-by-capability. v68 (2026-10-08): click-to-play Q&A video embeds (youtube-nocookie facade + VideoObject JSON-LD) on home, /platform, /why-onam, Estate/FinOps/DRM, AIOps and 9 security product pages. v67: SEO cycle 2 — DSPM, code security, attack path learn pages; attack path + API security product pages. v65–v66: SEO push — KSPM/CWPP/CIEM learn pages, Wiz alternatives + best CSPM refresh, new Wiz vs Orca POC post, FedRAMP ConMon + OCI/Alibaba/IBM/Azure pages. v64: AI-security page claims only what the product does. v63: website v2: Onam as a platform — new homepage, Products menu, Estate/FinOps/DRM flagship + 13 capability pages, /why-onam, marketplace strip, banners, docs/learn by product, logo "Onam", Onam AIOps naming; built FROM the local v62 image because Docker Desktop's registry proxy was failing — same node:22-alpine base). v62 — deployed 2026-10-05 (final accuracy sweep: government, blogs, learn, compare, tools, whitepapers, demo captions; stale brochure/case-study files retired; v61: CSPM, attack path, risk, compliance, CNAPP pages + docs reconciled with code; v60: homepage = end-to-end platform story with overview diagram; /disaster-recovery DRM page + docs; CDR claims trimmed; v59: /security → /trust 301; v58: owner-cleared code-security + CIEM figures; v57: reviewed ChatGPT header images on Code Security, CIEM, DSPM, AI Operations; v56: AI Code Fix page; code security, CIEM, DSPM and
> Onam Operations sections with docs and diagrams; Trust Center; comparison pages vs Snyk, Cyera and
> CIEM tools; six blog posts; meta descriptions ≤155; all Onam-own certification/SLA claims, onam.io
> addresses, "100% agentless" and unverified testimonials removed). Next is v81.
> Cluster:
> `deployment/cspm-docs-website` in `threat-engine-engines`, EKS
> `onam-eks-cluster` (ap-south-1). **Build with `NITRO_PRESET=node-server`**. The deployment has a 10 s preStop
> pause (added 2026-10-05) so rollouts serve no 502s — keep it if the deployment is recreated. The
> default preset emits a Cloudflare worker bundle, not the node server the image runs.

```bash
NITRO_PRESET=node-server npm run build        # also regenerates sitemap.xml + llms.txt
# Image lives in Onam's private ECR (Docker Hub is no longer used for the site; only engine-dspm stays there).
ECR=588989875114.dkr.ecr.ap-south-1.amazonaws.com/onam/cspm-docs-website
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 588989875114.dkr.ecr.ap-south-1.amazonaws.com
docker build --platform linux/amd64 -t $ECR:vN .
docker push $ECR:vN        # if Docker Desktop's login/push hangs, push with crane and a clean DOCKER_CONFIG
kubectl set image deployment/cspm-docs-website cspm-docs-website=$ECR:vN -n threat-engine-engines
kubectl rollout status deployment/cspm-docs-website -n threat-engine-engines
curl -s -o /dev/null -w '%{http_code}' https://www.onamsecurity.com/resources/blog/<slug>
```

Update the deployment memory's current-image line after a successful rollout.

## 6. Ping search engines

```bash
npx tsx scripts/indexnow.ts /resources/blog/<slug> /resources/blog /
```

(IndexNow → Bing/Yandex; Bing feeds ChatGPT search + Copilot. Google discovers via the
sitemap already registered in Search Console — for cornerstone posts, remind the user to
"Request indexing" on the URL in GSC for a same-day crawl.)

## 7. Social kit

Write `social-kits/<slug>.md` with paste-ready copy per platform. Rules:

- **LinkedIn** (company + personal): 120–200 words. Hook line, 3 short takeaways, link,
  2–4 hashtags max (#CloudSecurity #CSPM). No engagement-bait.
- **X/Twitter**: a 5–7 post thread. Post 1 = the hook (no link); link goes in the final post.
  Each post standalone-readable.
- **Reddit** (pick the fitting subs: r/cybersecurity, r/devops, r/aws, r/AZURE, r/googlecloud,
  r/kubernetes): discussion-first title phrased as the underlying question, 2–3 paragraph
  text post that gives the answer's core BEFORE the link, and an explicit "(disclosure: I
  work on Onam)" line. Flag in the kit: Reddit/HN must be posted by a human who sticks
  around to reply — automated or drive-by posting gets banned and damages the brand.
- **Hacker News**: only for genuinely technical deep-dives (architecture, detection
  engineering). Skip vendor-comparison or marketing-angle posts — say so in the kit.
- **Dev.to / Medium cross-post**: note to republish the full body with `canonical_url`
  set to the onamsecurity.com URL (free reach, no duplicate-content risk).
- If the user has a scheduler (Buffer/Postiz) connected, note the kit is ready to load there.

## 8. Report

Final message: live URL, IndexNow result, kit file path, the approval you acted on (who,
and the `audit.jsonl` timestamp of the gate run it approved), the web-check verdicts, and
the one manual step list (GSC request-indexing, human-posted Reddit/HN if applicable).
