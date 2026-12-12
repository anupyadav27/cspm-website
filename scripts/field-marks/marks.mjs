// Onam field marks: the one source for the site's icons (and, from phase 3, the hero's).
//
// Drawn by hand on a 24 x 24 grid, 2 px padding, 20 px live area (BRAND-IDENTITY-DIRECTION.md section 5.2).
// Every element below is one node or one stroke, so each SVG stays editable shape by shape.
// Rules every drawing follows:
//   - stroke 1.5 at 24 px, currentColor, square caps, mitred joins (set once on the <svg>, never per element)
//   - angles 0, 45 and 90 degrees, plus true circles (no ellipses)
//   - corners 0 px
//   - fill only for the subject node (a solid 3 x 3 square: "the thing this is about") and small dots
//   - no shields, padlocks, robots, brains, chips, sparkles, stars, rockets, bolts, wands or globes
//
// Edit this file, then run: node scripts/generate-field-marks.mjs
// The generator writes src/components/site/icons.tsx; with --svg <dir> and --sheet <file> it also writes the
// SVG sources and the contact sheet used as review evidence.

// ---------------------------------------------------------------- element helpers
const P = (id, d) => ({ tag: "path", id, d });
const R = (id, x, y, width, height) => ({ tag: "rect", id, x, y, width, height });
const C = (id, cx, cy, r) => ({ tag: "circle", id, cx, cy, r });
/** The subject node: a solid 3 x 3 square with its top-left corner at (x, y). */
const N = (x, y, id = "subject-node") => ({ tag: "rect", id, x, y, width: 3, height: 3, fill: true });
/** A small solid dot (punctuation, the "i" of info, menu dots). */
const D = (id, x, y, s = 1.5) => ({ tag: "rect", id, x, y, width: s, height: s, fill: true });
/** A dashed stroke. With square caps each dash grows 0.75 px at both ends, so "a b" draws (a + 1.5) on, (b - 1.5) off. */
const dashed = (el, dash) => ({ ...el, dash });

// ---------------------------------------------------------------- the 24 field marks
// Group and meaning follow the brief's vocabulary table. The last two (network, control) are the maker's choice to
// complete 24; the brief lists 22. Both are flagged for the Creative Director and the SME council.
export const FIELD_MARKS = [
  // Things
  { key: "resource", name: "ResourceMark", group: "Things", meaning: "A cloud resource: a frame around the subject node.",
    els: [R("frame", 4, 4, 16, 16), N(10.5, 10.5)] },
  { key: "identity", name: "IdentityMark", group: "Things", meaning: "An identity (user, service account, principal): a card with the subject node as its photo.",
    els: [R("card", 3, 6, 18, 12), N(6, 10.5), P("name-line", "M12 10.5H18"), P("detail-line", "M12 13.5H16")] },
  { key: "role", name: "RoleMark", group: "Things", meaning: "A role: a label an identity can take on, pointing to what it grants.",
    els: [P("tag", "M3 7H15L20 12L15 17H3Z"), N(6, 10.5)] },
  { key: "data-store", name: "DataStoreMark", group: "Things", meaning: "A data store (bucket, database, disk): three tiers, the subject node in the middle one.",
    els: [R("frame", 4, 3, 16, 18), P("tier-1", "M4 9H20"), P("tier-2", "M4 15H20"), N(6.5, 10.5)] },
  { key: "secret", name: "SecretMark", group: "Things", meaning: "A secret (key, token, password): a masked value field.",
    els: [R("field", 2, 7, 20, 10), N(5.5, 10.5, "mask-1"), N(10.5, 10.5, "subject-node"), N(15.5, 10.5, "mask-3")] },
  { key: "workload", name: "WorkloadMark", group: "Things", meaning: "A workload (VM, container, function): a ribbed unit with the subject node running inside.",
    els: [R("unit", 3, 6, 18, 12), P("rib-left", "M9 6V18"), P("rib-right", "M15 6V18"), N(10.5, 10.5)] },
  { key: "repository", name: "RepositoryMark", group: "Things", meaning: "A code repository: a bound ledger with a spine and entries.",
    els: [R("binder", 5, 3, 14, 18), P("spine", "M8.5 3V21"), N(11.5, 6.5), P("entry-1", "M11.5 13H16"), P("entry-2", "M11.5 16.5H15")] },
  { key: "saas-tenant", name: "SaasTenantMark", group: "Things", meaning: "A SaaS tenant: an application window split into tenants, ours holding the subject node.",
    els: [R("window", 3, 4, 18, 16), P("title-bar", "M3 8H21"), P("tenant-split", "M12 8V20"), N(6, 12.5)] },
  { key: "cloud-account", name: "CloudAccountMark", group: "Things", meaning: "A cloud account or subscription: a cloud drawn from three true circles, the subject node inside.",
    els: [P("cloud", "M7 19A3 3 0 0 1 7 13A5 5 0 0 1 17 13A3 3 0 0 1 17 19Z"), N(10.5, 13)] },
  // Relations
  { key: "path", name: "PathMark", group: "Relations", meaning: "An attack path: two nodes and one edge, reaching the subject.",
    els: [R("from-node", 3, 15, 6, 6), P("edge", "M9 15L15 9"), R("to-node", 15, 3, 6, 6), N(16.5, 4.5)] },
  { key: "exposure", name: "ExposureMark", group: "Relations", meaning: "Exposure: the subject node inside a bracket that opens outward, with its reach leaving.",
    els: [P("bracket", "M14 4H5V20H14"), N(8.5, 10.5), P("reach", "M11.5 12H21"), P("reach-head", "M18 9L21 12L18 15")] },
  { key: "boundary", name: "BoundaryMark", group: "Relations", meaning: "A boundary (account, network or trust edge): a dashed frame around the subject node.",
    els: [dashed(R("frame", 3, 3, 18, 18), "2.5 3.5"), N(10.5, 10.5)] },
  { key: "permission", name: "PermissionMark", group: "Relations", meaning: "A permission: a key-shaped edge from the subject node to what it opens.",
    els: [C("bow", 7, 12, 4), N(5.5, 10.5), P("shaft", "M11 12H21"), P("bit-1", "M17 12V16"), P("bit-2", "M20 12V15")] },
  // Work
  { key: "finding", name: "FindingMark", group: "Work", meaning: "A finding: the subject node with a margin-note tick leading to its label.",
    els: [N(4, 17), P("leader", "M7 17L13 11H21"), P("label-line", "M15 15H21")] },
  { key: "evidence", name: "EvidenceMark", group: "Work", meaning: "Evidence: a sheet with a folded corner and a hash mark (the record can be checked).",
    els: [P("sheet", "M5 3H15L19 7V21H5Z"), P("fold", "M15 3V7H19"), P("hash-h1", "M8.5 13H15.5"), P("hash-h2", "M8.5 16.5H15.5"),
      P("hash-v1", "M10.5 11V18.5"), P("hash-v2", "M13.5 11V18.5")] },
  { key: "approval", name: "ApprovalMark", group: "Work", meaning: "An approval: a stamp, a circle with a check.",
    els: [C("stamp", 12, 12, 9), P("check", "M7.5 12L10.5 15L16.5 9")] },
  { key: "fix", name: "FixMark", group: "Work", meaning: "A fix: a diff mark, a line taken out and a line put in.",
    els: [P("minus", "M3 8H9"), P("removed-line", "M12 8H21"), P("plus-h", "M3 16H9"), P("plus-v", "M6 13V19"), P("added-line", "M12 16H21")] },
  { key: "ticket", name: "TicketMark", group: "Work", meaning: "A ticket (Jira, ServiceNow): a notched stub with a perforation, the subject node on it.",
    els: [P("stub", "M3 6H21V10A2 2 0 0 0 21 14V18H3V14A2 2 0 0 0 3 10Z"), dashed(P("perforation", "M15 8V16"), "1 3"), N(7.5, 10.5)] },
  { key: "rescan", name: "RescanMark", group: "Work", meaning: "A re-scan: a circular arrow broken at the subject node, coming back to check it.",
    els: [P("loop", "M16 5.072A8 8 0 1 1 6.343 6.343"), P("head", "M2.843 6.343H6.343V9.843"), N(10.5, 2.5)] },
  // Agents
  { key: "agent", name: "AgentMark", group: "Agents", meaning: "An agent: the subject node inside a bracket pair. No face.",
    els: [P("bracket-left", "M8 4H4V20H8"), P("bracket-right", "M16 4H20V20H16"), N(10.5, 10.5)] },
  { key: "reviewer", name: "ReviewerMark", group: "Agents", meaning: "A human reviewer: head and shoulders in one stroke.",
    els: [P("figure", "M4 21V17L7 14H10A3.606 3.606 0 1 1 14 14H17L20 17V21")] },
  { key: "handover", name: "HandoverMark", group: "Agents", meaning: "A handover: two nodes, one edge, a small gate between them.",
    els: [N(3, 10.5, "from-node"), P("edge-in", "M6 12H10"), R("gate", 10, 8, 4, 8), P("edge-out", "M14 12H16.5"), R("to-node", 16.5, 9.5, 5, 5)] },
  // Added to complete 24 (maker's choice, flagged)
  { key: "network", name: "NetworkMark", group: "Relations", meaning: "A network (VPC, subnet, graph): a bus with attached nodes, the subject node on it.",
    els: [P("bus", "M3 12H21"), P("drop-1", "M7 12V7"), R("node-1", 5, 3, 4, 4), P("drop-2", "M17 12V7"), R("node-2", 15, 3, 4, 4),
      P("drop-3", "M12 12V17.5"), N(10.5, 17.5)] },
  { key: "control", name: "ControlMark", group: "Work", meaning: "A compliance control: a ruled checklist, the subject node marking this control.",
    els: [R("box-1", 3, 4, 4, 4), P("rule-1", "M10 6H21"), N(3.5, 10.5), P("rule-2", "M10 12H21"), R("box-3", 3, 16, 4, 4), P("rule-3", "M10 18H17")] },
];

// ---------------------------------------------------------------- extended marks (same grammar, site vocabulary)
export const EXTENDED_MARKS = [
  { key: "event", name: "EventMark", group: "Extended", meaning: "A runtime event or detection signal: a stepped trace.",
    els: [P("trace", "M3 14H7V7H11V17H15V11H17V14H21")] },
  { key: "chart", name: "ChartMark", group: "Extended", meaning: "A report or chart: axes and three bars.",
    els: [P("axes", "M4 3V20H21"), R("bar-1", 7, 11, 3, 6), R("bar-2", 12, 6, 3, 11), R("bar-3", 17, 13, 3, 4)] },
  { key: "trend-up", name: "TrendUpMark", group: "Extended", meaning: "A rising trend.",
    els: [P("axes", "M3 3V21H21"), P("line", "M7 16L11 12L13 14L19 8"), P("head", "M15 8H19V12")] },
  { key: "trend-down", name: "TrendDownMark", group: "Extended", meaning: "A falling trend.",
    els: [P("axes", "M3 3V21H21"), P("line", "M7 8L11 12L13 10L18 15"), P("head", "M18 11V15H14")] },
  { key: "gauge", name: "GaugeMark", group: "Extended", meaning: "A score: a half dial with one needle.",
    els: [P("dial", "M4 17A8 8 0 0 1 20 17"), P("needle", "M12 17L16.5 12.5"), N(10.5, 15.5)] },
  { key: "scan", name: "ScanMark", group: "Extended", meaning: "A scan or view: four frame corners and a scan line.",
    els: [P("corner-tl", "M3 8V3H8"), P("corner-tr", "M16 3H21V8"), P("corner-br", "M21 16V21H16"), P("corner-bl", "M8 21H3V16"), P("scan-line", "M6 12H18")] },
  { key: "code", name: "CodeMark", group: "Extended", meaning: "Source code: a pair of angle brackets.",
    els: [P("open", "M9 6L3 12L9 18"), P("close", "M15 6L21 12L15 18")] },
  { key: "terminal", name: "TerminalMark", group: "Extended", meaning: "A terminal or command line: a frame, a prompt and a cursor line.",
    els: [R("frame", 3, 4, 18, 16), P("prompt", "M7 9L10 12L7 15"), P("cursor", "M12 15H17")] },
  { key: "document", name: "DocumentMark", group: "Extended", meaning: "A document: a sheet with a folded corner and text lines.",
    els: [P("sheet", "M5 3H15L19 7V21H5Z"), P("fold", "M15 3V7H19"), P("line-1", "M8 11H16"), P("line-2", "M8 14H16"), P("line-3", "M8 17H13")] },
  { key: "guide", name: "GuideMark", group: "Extended", meaning: "A guide or course: an open book.",
    els: [P("page-left", "M12 7L10 5H3V19H10L12 21"), P("page-right", "M12 7L14 5H21V19H14L12 21"), P("spine", "M12 7V21")] },
  { key: "calendar", name: "CalendarMark", group: "Extended", meaning: "A date or schedule: a calendar sheet with the subject node on the day.",
    els: [R("sheet", 3, 5, 18, 16), P("header", "M3 10H21"), P("ring-1", "M8 3V7"), P("ring-2", "M16 3V7"), N(14.5, 14.5)] },
  { key: "clock", name: "ClockMark", group: "Extended", meaning: "Time, history or a timer: a dial with two hands.",
    els: [C("dial", 12, 12, 9), P("hands", "M12 7V12H16")] },
  { key: "mail", name: "MailMark", group: "Extended", meaning: "Email: an envelope.",
    els: [R("envelope", 3, 6, 18, 12), P("flap", "M3 6L9 12H15L21 6")] },
  { key: "message", name: "MessageMark", group: "Extended", meaning: "A conversation or support: a speech box.",
    els: [P("box", "M3 4H21V16H10L6 20V16H3Z")] },
  { key: "building", name: "BuildingMark", group: "Extended", meaning: "An organisation or industry: a building on a ground line.",
    els: [P("ground", "M2 21H22"), R("tower", 5, 3, 9, 18), R("annex", 14, 9, 5, 12), P("floor-1", "M8 7H11"), P("floor-2", "M8 11H11"), P("floor-3", "M8 15H11")] },
  { key: "cost", name: "CostMark", group: "Extended", meaning: "Cost or billing: a receipt with a torn edge.",
    els: [P("receipt", "M5 3H19V21L17 19L15 21L13 19L11 21L9 19L7 21L5 19Z"), P("line-1", "M8 7.5H16"), P("line-2", "M8 11H16"), P("line-3", "M8 14.5H12")] },
  { key: "connector", name: "ConnectorMark", group: "Extended", meaning: "An integration or connector: a plug.",
    els: [P("pin-1", "M9 3V7"), P("pin-2", "M15 3V7"), R("body", 6, 7, 12, 7), P("lead", "M12 14V21")] },
  { key: "layers", name: "LayersMark", group: "Extended", meaning: "Layers or a stack: three offset sheets.",
    els: [R("sheet-back", 9, 3, 12, 9), P("sheet-middle", "M6 6V15H18"), P("sheet-front", "M3 9V18H15")] },
  { key: "dashboard", name: "DashboardMark", group: "Extended", meaning: "A dashboard: a frame split into panels.",
    els: [R("frame", 3, 3, 18, 18), P("split-v", "M10 3V21"), P("split-h", "M10 11H21")] },
];

// ---------------------------------------------------------------- interface glyphs (same grammar, no meaning beyond the control)
export const GLYPHS = [
  { key: "arrow-right", name: "ArrowRightGlyph", els: [P("shaft", "M4 12H20"), P("head", "M14 6L20 12L14 18")] },
  { key: "arrow-left", name: "ArrowLeftGlyph", els: [P("shaft", "M20 12H4"), P("head", "M10 6L4 12L10 18")] },
  { key: "arrow-down", name: "ArrowDownGlyph", els: [P("shaft", "M12 4V20"), P("head", "M6 14L12 20L18 14")] },
  { key: "arrow-up-right", name: "ArrowUpRightGlyph", els: [P("shaft", "M6 18L18 6"), P("head", "M9 6H18V15")] },
  { key: "chevron-right", name: "ChevronRightGlyph", els: [P("chevron", "M9 5L16 12L9 19")] },
  { key: "chevron-left", name: "ChevronLeftGlyph", els: [P("chevron", "M15 5L8 12L15 19")] },
  { key: "chevron-down", name: "ChevronDownGlyph", els: [P("chevron", "M5 9L12 16L19 9")] },
  { key: "chevron-up", name: "ChevronUpGlyph", els: [P("chevron", "M5 15L12 8L19 15")] },
  { key: "close", name: "CloseGlyph", els: [P("stroke-1", "M5 5L19 19"), P("stroke-2", "M19 5L5 19")] },
  { key: "plus", name: "PlusGlyph", els: [P("vertical", "M12 4V20"), P("horizontal", "M4 12H20")] },
  { key: "minus", name: "MinusGlyph", els: [P("horizontal", "M4 12H20")] },
  { key: "check", name: "CheckGlyph", els: [P("check", "M4 12L9 17L20 6")] },
  { key: "check-square", name: "CheckSquareGlyph", els: [R("square", 3, 3, 18, 18), P("check", "M7 12L10 15L17 8")] },
  { key: "menu", name: "MenuGlyph", els: [P("bar-1", "M3 6H21"), P("bar-2", "M3 12H21"), P("bar-3", "M3 18H21")] },
  { key: "more", name: "MoreGlyph", els: [D("dot-1", 4.5, 10.5, 3), D("dot-2", 10.5, 10.5, 3), D("dot-3", 16.5, 10.5, 3)] },
  { key: "play", name: "PlayGlyph", els: [P("triangle", "M8 4L16 12L8 20Z")] },
  { key: "pause", name: "PauseGlyph", els: [P("bar-1", "M8 5V19"), P("bar-2", "M16 5V19")] },
  { key: "replay", name: "ReplayGlyph", els: [P("loop", "M17.657 6.343A8 8 0 1 1 6.343 6.343"), P("head", "M2.843 6.343H6.343V9.843")] },
  { key: "undo", name: "UndoGlyph", els: [P("path", "M4 8H15A5 5 0 0 1 15 18H8"), P("head", "M8 4L4 8L8 12")] },
  { key: "external-link", name: "ExternalLinkGlyph", els: [P("frame", "M10 4H4V20H20V14"), P("head", "M14 4H20V10"), P("shaft", "M20 4L11 13")] },
  { key: "download", name: "DownloadGlyph", els: [P("shaft", "M12 3V15"), P("head", "M6 9L12 15L18 9"), P("tray", "M4 20H20")] },
  { key: "info", name: "InfoGlyph", els: [C("ring", 12, 12, 9), D("dot", 11.25, 7, 1.5), P("stem", "M12 11V17")] },
  { key: "help", name: "HelpGlyph", els: [C("ring", 12, 12, 9), P("hook", "M9 9V7H15V11H12V13.5"), D("dot", 11.25, 16, 1.5)] },
  { key: "warning", name: "WarningGlyph", els: [P("diamond", "M12 2.5L21.5 12L12 21.5L2.5 12Z"), P("stem", "M12 7.5V13"), D("dot", 11.25, 15.25, 1.5)] },
  { key: "quote", name: "QuoteGlyph", els: [P("mark-1", "M4 6H10V12L7 15V12H4Z"), P("mark-2", "M14 6H20V12L17 15V12H14Z")] },
  { key: "grip", name: "GripGlyph", els: [D("dot-1", 8, 5, 2), D("dot-2", 14, 5, 2), D("dot-3", 8, 11, 2), D("dot-4", 14, 11, 2), D("dot-5", 8, 17, 2), D("dot-6", 14, 17, 2)] },
  { key: "panel", name: "PanelGlyph", els: [R("frame", 3, 4, 18, 16), P("rail", "M9 4V20")] },
  { key: "maximize", name: "MaximizeGlyph", els: [P("corner-tr", "M14 4H20V10"), P("diag-tr", "M20 4L14 10"), P("corner-bl", "M10 20H4V14"), P("diag-bl", "M4 20L10 14")] },
  { key: "circle", name: "CircleGlyph", els: [C("ring", 12, 12, 8)] },
  { key: "ban", name: "BanGlyph", els: [C("ring", 12, 12, 9), P("bar", "M5.636 5.636L18.364 18.364")] },
  { key: "map-pin", name: "MapPinGlyph", els: [C("head", 12, 9, 6), N(10.5, 7.5), P("stem", "M12 15V21")] },
  { key: "power", name: "PowerGlyph", els: [P("ring", "M17.657 6.343A8 8 0 1 1 6.343 6.343"), P("bar", "M12 3V12")] },
  { key: "search", name: "SearchGlyph", els: [C("lens", 10, 10, 6), P("handle", "M14.5 14.5L20 20")] },
];

// ---------------------------------------------------------------- third-party platform marks (footer links only)
// Simplified monoline versions in the field-mark stroke. They name another company's platform, so they are not field
// marks and do not follow the angle rule strictly. The Creative Director decides whether the official marks replace them.
export const SOCIAL = [
  { key: "linkedin", name: "LinkedInGlyph", els: [R("frame", 3, 3, 18, 18), D("i-dot", 7.25, 6.5, 1.5), P("i-stem", "M8 10.5V17"), P("n", "M11.5 17V10.5H16.5V17")] },
  { key: "github", name: "GitHubGlyph", els: [C("ring", 12, 12, 9), P("cat", "M8.5 18V15L7 13.5V8L9 10H15L17 8V13.5L15.5 15V18")] },
  { key: "youtube", name: "YouTubeGlyph", els: [R("screen", 2, 5, 20, 14), P("play", "M10 8L14 12L10 16Z")] },
  { key: "x", name: "XGlyph", els: [P("bar", "M4 4H9L20 20H15Z"), P("cross-1", "M19.5 4L13.5 10.5"), P("cross-2", "M10.5 13.5L4.5 20")] },
];

export const ALL = [...FIELD_MARKS, ...EXTENDED_MARKS, ...GLYPHS, ...SOCIAL];

// ---------------------------------------------------------------- old export names, kept as aliases for one release (R2)
// Each old name (lucide names drawn with Material Symbols, plus the lucide-react imports in TalkToUs and the footer)
// resolves to the mark that names the same object. One alias = one mark site-wide; where a page uses the old name for
// something else, the page is changed in its own phase (2 to 5) to import the mark by its new name.
// [old name, new component, why]
export const ALIASES = [
  ["Activity", "EventMark", "runtime activity and detections"],
  ["AlertTriangle", "WarningGlyph", "warning callout"],
  ["AppWindow", "SaasTenantMark", "applications and SaaS"],
  ["ArrowDown", "ArrowDownGlyph", "control"],
  ["ArrowLeft", "ArrowLeftGlyph", "control"],
  ["ArrowRight", "ArrowRightGlyph", "control"],
  ["ArrowUpRight", "ArrowUpRightGlyph", "control"],
  ["BadgeCheck", "ApprovalMark", "verified or approved"],
  ["Ban", "BanGlyph", "blocked"],
  ["BarChart3", "ChartMark", "reports"],
  ["Blocks", "LayersMark", "building blocks, IaC and integrations layer"],
  ["BookOpen", "GuideMark", "guides"],
  ["BookOpenText", "GuideMark", "guides"],
  ["Bot", "AgentMark", "AI agents (banned robot face replaced)"],
  ["Box", "ResourceMark", "a resource"],
  ["Boxes", "WorkloadMark", "containers and workloads"],
  ["Briefcase", "BuildingMark", "business, case studies"],
  ["Bug", "FindingMark", "a vulnerability is a finding"],
  ["Building2", "BuildingMark", "organisation, government"],
  ["Calculator", "CostMark", "cost and pricing"],
  ["CalendarCheck", "CalendarMark", "dates, schedules"],
  ["CalendarRange", "CalendarMark", "dates, schedules"],
  ["Check", "CheckGlyph", "tick"],
  ["CheckCircle2", "ApprovalMark", "checked, approved"],
  ["CheckSquare", "CheckSquareGlyph", "pass status glyph (tick in a square, section 5.1)"],
  ["ChevronDown", "ChevronDownGlyph", "control"],
  ["ChevronLeft", "ChevronLeftGlyph", "control"],
  ["ChevronRight", "ChevronRightGlyph", "control"],
  ["ChevronUp", "ChevronUpGlyph", "control"],
  ["Circle", "CircleGlyph", "radio and bullet dot"],
  ["ClipboardCheck", "ControlMark", "compliance checks"],
  ["ClipboardList", "DocumentMark", "lists, plans"],
  ["Clock", "ClockMark", "time"],
  ["Cloud", "CloudAccountMark", "cloud accounts and providers"],
  ["CloudUpload", "CloudAccountMark", "onboarding a cloud account"],
  ["Cloudy", "CloudAccountMark", "cloud"],
  ["Coins", "CostMark", "cost"],
  ["Compass", "PathMark", "direction; the logo is never reused as an icon"],
  ["Container", "WorkloadMark", "containers"],
  ["Cpu", "WorkloadMark", "compute (banned chip-as-AI replaced)"],
  ["Crosshair", "FindingMark", "a located risk"],
  ["Database", "DataStoreMark", "data stores"],
  ["DollarSign", "CostMark", "cost"],
  ["Download", "DownloadGlyph", "control"],
  ["ExternalLink", "ExternalLinkGlyph", "control"],
  ["Eye", "ScanMark", "visibility, detection views"],
  ["FileCheck", "EvidenceMark", "evidence and reports"],
  ["FileCheck2", "EvidenceMark", "evidence and reports"],
  ["FileCode2", "CodeMark", "code and IaC files"],
  ["FileSearch", "SearchGlyph", "search in files"],
  ["FileText", "DocumentMark", "documents"],
  ["Gamepad2", "WorkloadMark", "gaming customer story (workloads)"],
  ["Gauge", "GaugeMark", "scores"],
  ["GitBranch", "RepositoryMark", "code repositories"],
  ["GitCompareArrows", "FixMark", "diffs and changes"],
  ["GitFork", "RepositoryMark", "code repositories"],
  ["GitPullRequest", "FixMark", "a proposed change"],
  ["Globe", "ExposureMark", "internet reach and public access (banned globe replaced)"],
  ["Globe2", "NetworkMark", "regions and global networks (banned globe replaced)"],
  ["GraduationCap", "GuideMark", "learning"],
  ["GripVertical", "GripGlyph", "resize handle"],
  ["Handshake", "HandoverMark", "partners and handover"],
  ["HardDrive", "DataStoreMark", "disks and storage"],
  ["HeartPulse", "EventMark", "healthcare, health signals"],
  ["HelpCircle", "HelpGlyph", "help"],
  ["History", "ClockMark", "history"],
  ["Info", "InfoGlyph", "information"],
  ["KeyRound", "PermissionMark", "keys and permissions"],
  ["Landmark", "BuildingMark", "financial services, government"],
  ["Layers", "LayersMark", "layers"],
  ["LayoutDashboard", "DashboardMark", "dashboards"],
  ["Library", "GuideMark", "library"],
  ["LifeBuoy", "MessageMark", "support"],
  ["ListChecks", "ControlMark", "checklists and controls"],
  ["ListOrdered", "DocumentMark", "ordered steps"],
  ["Lock", "SecretMark", "encryption and secrets (banned padlock replaced)"],
  ["LockOpen", "ExposureMark", "unencrypted or open (banned padlock replaced)"],
  ["Mail", "MailMark", "email"],
  ["MapPin", "MapPinGlyph", "location"],
  ["Maximize2", "MaximizeGlyph", "control"],
  ["Menu", "MenuGlyph", "control"],
  ["MessageSquare", "MessageMark", "conversation"],
  ["Minus", "MinusGlyph", "control"],
  ["MoreHorizontal", "MoreGlyph", "control"],
  ["Network", "NetworkMark", "networks and graphs"],
  ["Newspaper", "DocumentMark", "news and articles"],
  ["Package", "ResourceMark", "packages and dependencies"],
  ["PanelLeft", "PanelGlyph", "sidebar control"],
  ["PiggyBank", "CostMark", "savings"],
  ["Pause", "PauseGlyph", "control"],
  ["Play", "PlayGlyph", "control"],
  ["Plug", "ConnectorMark", "integrations"],
  ["Plus", "PlusGlyph", "control"],
  ["Power", "PowerGlyph", "kill switch"],
  ["Quote", "QuoteGlyph", "quotation"],
  ["Radar", "ScanMark", "scanning"],
  ["Radio", "EventMark", "detection signals"],
  ["Rocket", "ArrowUpRightGlyph", "get started (banned rocket replaced)"],
  ["RotateCcw", "RescanMark", "re-scan and re-check"],
  ["Route", "PathMark", "attack paths"],
  ["Scale", "ControlMark", "compliance and governance"],
  ["ScanLine", "ScanMark", "scanning"],
  ["ScanSearch", "ScanMark", "scanning"],
  ["ScrollText", "EvidenceMark", "audit trail and logs"],
  ["Search", "SearchGlyph", "search"],
  ["Server", "WorkloadMark", "servers and VMs"],
  ["Share2", "NetworkMark", "graph and relationships"],
  ["Shield", "BoundaryMark", "posture boundary (banned shield replaced)"],
  ["ShieldAlert", "FindingMark", "a risk found (banned shield replaced)"],
  ["ShieldCheck", "ControlMark", "posture and controls passing (banned shield replaced)"],
  ["ShieldHalf", "BoundaryMark", "posture and secrets boundary (banned shield replaced)"],
  ["ShoppingBag", "CostMark", "marketplace purchase"],
  ["ShoppingCart", "CostMark", "retail customer story"],
  ["Sparkles", "FixMark", "AI fix prompt (banned sparkle replaced)"],
  ["Star", "FindingMark", "a noted point (banned star replaced)"],
  ["Terminal", "TerminalMark", "command line"],
  ["Timer", "ClockMark", "timing"],
  ["TrendingDown", "TrendDownMark", "falling trend"],
  ["TrendingUp", "TrendUpMark", "rising trend"],
  ["Unplug", "ConnectorMark", "disconnect"],
  ["UserRound", "ReviewerMark", "a person"],
  ["Users", "IdentityMark", "identities (CIEM) and owners"],
  ["Users2", "IdentityMark", "identities"],
  ["Wand2", "FixMark", "AI code fix (banned wand replaced)"],
  ["Webhook", "ConnectorMark", "webhooks and integrations"],
  ["Workflow", "PathMark", "workflows"],
  ["Wrench", "FixMark", "remediation"],
  ["X", "CloseGlyph", "close"],
  ["ChevronDownIcon", "ChevronDownGlyph", "shadcn calendar name"],
  ["ChevronLeftIcon", "ChevronLeftGlyph", "shadcn calendar name"],
  ["ChevronRightIcon", "ChevronRightGlyph", "shadcn calendar name"],
  // were re-exported from lucide-react
  ["Github", "GitHubGlyph", "footer link"],
  ["Linkedin", "LinkedInGlyph", "footer and team link"],
  ["Twitter", "XGlyph", "footer link"],
  ["Youtube", "YouTubeGlyph", "footer link"],
  // were imported from lucide-react in TalkToUs.tsx
  ["Code2", "CodeMark", "developer topic"],
  ["MonitorPlay", "PlayGlyph", "watch a demo"],
  ["Receipt", "CostMark", "pricing and billing topic"],
];

// Hero (marketing/onam-assets/website-redesign-2026-12/hero/hero.gen.py ICON, lines 93-111) -> mark, for phase 3.
export const HERO_MAP = [
  ["check", "CheckGlyph"], ["clock", "ClockMark"], ["alert", "WarningGlyph"], ["server", "WorkloadMark"],
  ["key", "PermissionMark"], ["database", "DataStoreMark"], ["bot", "AgentMark"], ["pause", "PauseGlyph"],
  ["replay", "ReplayGlyph"], ["undo", "UndoGlyph"], ["terminal", "TerminalMark"], ["arrow", "ArrowRightGlyph"],
  ["clip", "EvidenceMark"], ["scan", "ScanMark"], ["cloud", "CloudAccountMark"], ["window", "SaasTenantMark"],
  ["branch", "RepositoryMark"], ["shieldcheck", "ControlMark"],
];
