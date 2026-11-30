# Project Backlog (v2.0 — Updated 30/11/2026)

> Authoritative task list. Full Vietnamese functional spec: `docs/SRS.md` (**v2.0**). Stage 1 handoff & print spec: [`docs/gemini-output/HANDOFF_CLAUDE.md`](./gemini-output/HANDOFF_CLAUDE.md). T-01 → T-49 below are kept as history; new work starts at **T-50** (section "Stage 5: v2.0"). The .xlsx file is generated from this file.

## Done
- **Core v1–v1.3**: `T-01`, `T-03 → T-16`, `T-18`, `T-21`, `T-22`, `T-24`, `T-26`, `T-27`, `T-28`, `T-30`, `T-31` (`T-17`/`T-19`/`T-20` superseded by `T-28`/`T-29`/`T-33`; `edit_token` replaced in `T-38 → T-40`).
- **Stage 1 Code (Gemini — 114/114 tests, typecheck & lint PASS)**:
  - `T-45`: Web data contract (`sections` FR-10, `style` FR-15, `fit`/`focus` FR-16, `borderWidth`), plug-in registry (`src/lib/web-styles.ts`), Zod + `collectUserImageUrls(canvas, web?)`, store Undo/Redo.
  - `T-44`: Aspect-ratio lock (all except `lined_area`), focal-point crop + `FocusPicker`, customizable white photo border (`0..48` px), `CardZoomModal` tap-to-zoom.
  - `T-33`, `T-35`, `T-46`, `T-47`: Scrollable story page (all 8 FR-10 sections), DB-free `/xem-thu/[mau]`, wired `docs/gemini-output/T-35-scroll-web-defaults.json`, all 4 Wave 1 themes (`warm_letter`, `starry_night`, `pastel`, `doodle`), all Wave 1 effects (`wax_seal`/`ribbon`/`hold_heart`, `slide`/`typewriter`/`lines`, `polaroid`/`flip`/`drop`, `none`/`hearts`/`stars`/`petals`, `count_up`/`flip_calendar`, `confetti`/`fireworks`/`heart_rain`, `intensity`, randomizer).

- **Claude (27/11/2026)**: `T-48` (touch audio for ribbon/hold_heart, a11y, tall-section reveal, local dates, modal focus, `/xem-thu` build fix), `T-32` (claim card + web URLs on create and on any one-sided PATCH, upload limit 20/h, `useImageUpload("web")`), `T-29` (1-page A4 PDF, geometry tests).
- **Owner requests outside the task list (28–30/11/2026, from git log)**: Canva creative suite (HEX picker, 12 image frames, 12 paper presets, 1-click kit palettes, header garlands, Photobooth, scratch card); Photobooth up to 8 photos / 4 layouts / 4 animations and **removal of the freeform board from the editor** (`f2d25de`); reply block & inbox, infinite-dodge accept, custom audio upload, homepage community reviews, post-print donate QR (`c5a6864`); story ending without card replay / footer notes (`8f69efb`); 8 built-in tracks, in-app audio trimmer, 12-char slugs (`34aa363`); max 5 active letters per account (`06256ae`); PRODUCT.md/DESIGN.md, contrast fix; Turnstile removed (`d8318b0`); first touch fix for text editing & dragging (`d167162`, not yet tested on real phones → `T-50`).

## Stage 1: Finish & Gate 1
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| ~~`T-48`~~ ✅ | Cross-review Stage 1 | Audit mobile mid-range perf, iOS Safari audio (`ribbon`/`hold_heart`), `prefers-reduced-motion`, widths `360/390/768/1366/1920px`, keyboard a11y; fix issues; commit | **Opus** | 2 | `T-47` |
| `T-49` | **Gate 1**: Live device QA | Deploy preview to Vercel (or LAN Wi-Fi); verify `/xem-thu/[mau]` on PC, iPhone, Android. **Must pass before Stage 2** | **Project Owner** | 1.5 | `T-48` |

## Stage 2: Web Content Authoring
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| ~~`T-32`~~ ✅ | Web images (max 8, 20 uploads/hr) | Claim both card + web URLs via `collectUserImageUrls(canvas, web)` into `set_letter_uploads` on create AND PATCH (**even when patching only one side**); reject unknown URLs; tests | **Opus** | 2 | `T-49` |
| ~~`T-34`~~ ✅ | Editor "Trang web" tab | Toggle/reorder sections, text inputs, web image upload + fit/focus, theme & effect pickers, Phone/PC preview toggle, Undo/Redo, mobile usable | **Sonnet** | 5 | `T-32` |

## Stage 3: Clean 1-Page A4 Print & Physical QA
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| ~~`T-29`~~ ✅ | Clean **1-page A4 PDF** (v1.7 spec) | Top (`y=10..198mm`): continuous C7 envelope (`144×188mm`) with 22mm tuck tab, 26mm curved slit on bottom flap, 180° top flap text, hidden glue tabs (hatch + drop icon), 2mm bleed. Bottom (`y=211..285mm`): flat `105×74mm` mini card (Front: greeting + QR; Back: blank paper for handwriting; no folding/back-gluing), 2mm bleed. **Zero helper text on paper** (icon-only `✂` & thin marks). No `pdf.text()` for user copy; respect image `focus` & `borderWidth`; geometry tests | **Opus** | 3.5 | `T-34` |
| ~~`T-37`~~ ✅ | Full-kit preview (FR-13) + draft PDF | Render via shared PDF functions; allow downloading draft PDF before publish; group mobile editor toolbar into Print / Web tabs (SRS 2.3) | **Sonnet** | 2.5 | `T-29` |
| `T-23A` | **Gate 2**: Print, cut, tuck & scan | **v1.8 (restored after the two-sheet trial):** print the 2-page PDF duplex (long edge) on 1 A4 sheet of 180–200 gsm, confirm the printer accepts it and the envelope folds without cracking; check front/back of the card line up within 2 mm; cut envelope & card; tuck flap into slit; scan QR (card back) on 2 phones. **Must pass before Stage 4** | **Project Owner** | 2 | `T-37` |

## Stage 4: Accounts & Launch
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| ~~`T-38`~~ ✅ | Auth & ownership (`0003`, `/api/me/*`) | Read `node_modules/next/dist/docs/`; verify session with Supabase; remove `edit_token`; owner + Origin checks; foreign card returns 404; upload ownership check; server-side route guards; internal-only redirects; migration & API tests | **Opus** | 4 | `T-23A` |
| ~~`T-39`~~ ✅ | Auth UI & Privacy Policy | Sign up/in, password reset, Google (disabled with Open-in-Browser guide in Threads/Zalo in-app browsers), `/chinh-sach-rieng-tu`, 360px ready, 60-day QR expiry notice | **Sonnet** | 3 | `T-38` |
| ~~`T-40`~~ ✅ | `/thiep-cua-toi` dashboard (replaces `/manage`) | Full FR-14 actions, `/editor?id=`, remove `edit_token` code, expiry date & `<= 7d` warning, screen-record tip | **Sonnet** | 3.5 | `T-39` |
| ~~`T-41`~~ ✅ | Account security review | Cross-account access tests on all APIs, CSRF, open redirects, no secret keys in client bundle, account deletion cascade | **Opus** | 1.5 | `T-40` |
| ~~`T-36`~~ ✅ | Final pre-launch review | XSS safety, image URL ownership, cron cleanup safety, end-to-end flow | **Opus** | 1.5 | `T-41` |
| `T-23B` | Real-device E2E QA | iPhone & Android full flow (auth incl. in-app browser, audio, scroll, `?to=`, responses, PDF, QR) | **Project Owner** | 1.5 | `T-36` |
| `T-25` | Production deploy & Threads launch | Launch script: `docs/gemini-output/T-25-threads-launch-script.md` | **Project Owner** | 3 | `T-23B` |

## Stage 5: v2.0 (SRS FR-18 → FR-21)

> Priority: **P0** = must ship before launch, **P1** = next, **P2** = after P1. Work top to bottom. "After" lists the task that must be finished first. Est (h) is a rough planning guess, not a measurement. Every task: one vertical slice, tests + `npm run lint`, `npm run typecheck`, `npm test`, commit. Shared constraints for every row: SRS §4.1 (360px, `prefers-reduced-motion`, keyboard & screen reader, mid-range phone, old letters still valid, print unchanged).

### 5A — P0: Phone card editor fixes (FR-18)
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| `T-50` 🟡 `d167162` `afabbd5` | **P0** · Text editing on phones: verify & finish `d167162` | AC-18.1–18.4: keyboard opens in the same tap from double-tap, "Sửa chữ", "Sửa nội dung" **and "Thêm chữ"** (currently no `flushSync`); fallback tap opens keyboard; input never covered by keyboard (visualViewport); Telex/VNI on iOS keyboard + Gboard types correctly; edit dialog has `aria-modal`, Esc / Android back closes, focus returns to opener; one Undo step per edit session (store test); PC inline editing unchanged (AC-18.11) | **Sonnet** | 2 | — |
| `T-51` 🟡 `afabbd5` | **P0** · Easier touch dragging | AC-18.5–18.6: 44×44 CSS px hit area for small elements (topmost wins), tap-without-move only selects, drag never scrolls the page; drag threshold constant in code; unit tests for hit-area maths; no change to saved coordinates format | **Opus** | 3 | `T-50` |
| `T-52` 🟡 `4081720` | **P0** · Nudge buttons on the floating toolbar | AC-18.7: arrow buttons (small/large step), 44px targets, repeated presses coalesce into one Undo step, disabled when locked; keyboard reachable; works on PC toolbar too | **Sonnet** | 1.5 | `T-51` |
| `T-53` 🟡 `afabbd5` | **P0** · Zoom the card view on phones | AC-18.8: +/−/"Vừa màn hình" buttons, pan when zoomed, zoom centred on selection; view-only state (not saved, not in PDF); Transformer anchors & text dialog still correct when zoomed; no animated zoom under reduced motion | **Opus** | 3 | `T-51` |
| `T-54` 🟡 `4081720` | **P0** · Layers list ("Các lớp") | AC-18.9: list elements of current face/board (type + first words of text), tap/Enter selects, shows locked state, reuses `moveLayer`; screen reader reads each row; available on PC and phone | **Sonnet** | 2 | `T-50` |
| `T-55` 🟡 `4081720` | **P0** · Property sheet does not hide the selection | AC-18.10: at 360×640 with the sheet open the selected element stays at least partly visible (canvas re-fits above the sheet or sheet height adapts); test at 360, 390, 768 px | **Sonnet** | 1.5 | `T-53` |
| `T-56` | **P0 Gate** · Phone editor QA | Owner checks AC-18.1–18.11 on a real iPhone (Safari), a mid-range Android (Chrome) and one in-app browser (Zalo or Messenger); record phone models and results; **must pass before 5B** | **Project Owner** | 1 | `T-52`, `T-54`, `T-55` |

### 5B — P1: Visual web page editor (FR-19)
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| `T-57` 🟡 `861d948` `39b7c90` | **P1** · Click-to-select bridge in the preview | AC-19.1–19.3, AC-19.9: new `select` message iframe → editor in `preview-bridge.ts` (same origin + same window, id must exist; tests); "Sửa" mode outlines/labels sections, click selects without firing blocks or effects; "Bấm thử" toggle; editor-only placeholder "Chạm để thêm nội dung" for enabled-but-empty sections (recipient page unchanged) | **Opus** | 3 | `T-56` |
| `T-58` 🟡 `4e8b9cb` | **P1** · New PC layout | Outline left (toggle, drag handle, up/down buttons, "Thêm phần"; fix `after:` drop marker colour in `SectionList.tsx`), preview centre, right panel tabs "Phần đang chọn / Phong cách / Nhạc nền" showing one section's fields (no accordion); 768–1023px: preview + panel, outline behind "Các phần"; AC-19.4–19.5; Undo/Redo unchanged | **Sonnet** | 4 | `T-57` |
| `T-59` 🟡 `4e8b9cb` | **P1** · New phone layout | AC-19.6: preview fills screen, tap a section opens a half/full bottom sheet with its fields, "Phần trước / Phần sau", "Các phần", "Phong cách", "Nhạc"; focused input expands the sheet and is not covered by the keyboard; remove the Soạn / Xem trước switch; 360px no horizontal scroll | **Sonnet** | 4 | `T-58` |
| `T-60` 🟡 `4e8b9cb` | **P1** · States & accessibility of the web editor | AC-19.7–19.8: preview loading skeleton, iframe error + "Thử lại", "Tạo trang web cuộn" empty state, WebProblems entries jump to the section, `aria-live` "Đang sửa: …", focus order outline → panel → preview; tests for the state logic | **Sonnet** | 2 | `T-59` |
| `T-61` | **P1 Gate** · Web editor usability | Owner edits the 4 default templates end to end on PC and phone using only the preview to pick sections; confirms the screenshot problems are gone | **Project Owner** | 1 | `T-60` |

### 5C — P2: Wave 2 effects (FR-20)
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| `T-62` 🟡 `734e49c` | **P2** · Data contract for wave 2 effects (done; `ready: false` on fade, filmstrip, snow, fireflies, bubbles, ring until T-63/T-64 set it true) | Add enum values (open: tear; textReveal: fade; photo: filmstrip; particle: snow, fireflies, bubbles; counter: ring) to `types/letter.ts`, Zod, `EFFECT_CATALOG` (Vietnamese labels); `randomWebStyle` also picks `garland`; AC-20.1, AC-20.8: tests that every value has a label & renderer and that old letters resolve exactly as before | **Opus** | 2 | `T-61` |
| `T-63` | **P2** · New background particles | Snow, fireflies, bubbles in `ParticleLayer` (AC-20.4: one layer, pause when hidden, per-level counts not above current counts, off under reduced motion) | **Sonnet** | 2 | `T-62` |
| `T-64` | **P2** · Fade text, filmstrip photos, ring counter | AC-20.2, AC-20.5: each has a static reduced-motion version; text stays fully readable by screen readers; transform/opacity only; 360px | **Sonnet** | 3 | `T-62` |
| `T-65` 🟡 `734e49c` | **P2** · "Tear the envelope edge" open effect | AC-20.3: swipe gesture plus button/Enter alternative, audio `play()` inside the user gesture (test on iOS), reduced motion opens instantly; does not block other controls | **Opus** | 3 | `T-62` |
| `T-66` | **P2** · Try-out button per effect | AC-20.6: "Xem thử" plays the effect in the preview; reduced motion shows a still + description; keyboard reachable | **Sonnet** | 2 | `T-63`, `T-64`, `T-65` |
| `T-67` | **P2** · Lazy-load effect code (moved after turn 8, needs T-66) | AC-20.7: `/l/[slug]` loads only the effects the letter uses; record JS size of `/l/[slug]` before/after in the PR | **Opus** | 2 | `T-66` |
| `T-68` | **P2 (wait for C-09)** · Wave 2 themes | Only after the owner picks them (SRS C-09): add via `WEB_THEME_REGISTRY`; accent contrast ≥ 3:1; old letters keep their theme | **Sonnet** | 4 | `T-62` |

### 5D — P2: Template library (FR-21)
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| `T-69` ✅ `6fd8db8` | **P2** · Template registry | Turn `templates.ts` into a registry of variants (`id`, occasion = one of the 4 `template_type`, name, description, tags); the 4 current templates become the defaults; AC-21.1–21.2: schema/QR/font/sticker/no-upload checks over the whole registry, `createFromTemplate` output unchanged for the 4 defaults; no DB change | **Opus** | 2.5 | `T-61` |
| `T-70` 🟡 `67545ba` | **P2 (wait for C-10)** · New template content | Gemini drafts content per occasion using `docs/GEMINI_PROMPTS.md` (number per occasion set by the owner, SRS C-10); no uploaded images; wired into the registry; all registry tests pass | **Project Owner** (Gemini) + **Sonnet** | 4 | `T-69` |
| `T-71` 🟡 `0c27f4d` | **P2** · Template library in the editor | AC-21.3–21.4: filter by occasion, lazy thumbnails, empty-filter message, "Xem thử trang web", confirm before replacing unsaved work, published letters keep their occasion; 360px one column; keyboard | **Sonnet** | 3 | `T-69` |
| `T-72` 🟡 `0c27f4d` | **P2** · Template library on the home page + preview route | AC-21.3, AC-21.5: home gallery with occasion filter and lazy thumbnails; `/xem-thu/[mau]` accepts variant ids and keeps the 4 old paths; no login, no DB writes | **Sonnet** | 3 | `T-71` |
| `T-73` | **P2 Gate** · Effects & templates QA | Owner checks FR-20 and FR-21 on PC, iPhone, mid-range Android, with reduced motion on and off; AC-21.6 old letters still open, edit and print | **Project Owner** | 1.5 | `T-67`, `T-70`, `T-72` |

### 5E — P1: Gaps between code and decisions (wait for SRS §7)
| Task | Scope | Acceptance Criteria | Owner | Est (h) | After |
|---|---|---|---|---|---|
| `T-74` 🟡 `dd05ecd` | **P1 (wait for C-03)** · Donate per CLAUDE.md rule 3 | `public/donate-qr-*.webp` + "Lưu ảnh QR" + "Copy số tài khoản" (bank name, account number, holder, no personal phone); 44px buttons; works in in-app browsers | **Sonnet** | 1 | owner sends assets |
| `T-75` 🟡 `dd05ecd` | **P1 (wait for C-05)** · Story ending footer | Small credit link back to the home page and the 60-day / screen-record reminder with the deletion date at the end of `/l/[slug]`; does not show in `/xem-thu` as a real date; readable at 360px | **Sonnet** | 1 | C-05 |
| `T-76` 🟡 `dd05ecd` | **P1 (wait for C-07)** · Schedule the cleanup cron | Pick one production host; schedule `GET /api/cron/cleanup` daily with `Authorization: Bearer $CRON_SECRET`; verify one run deletes an expired test letter and an orphan upload; update the stale `vercel.json` comment in the route. **Must be done before `T-25`** | **Opus** | 1.5 | C-07 |
| `T-77` 🟡 `dd05ecd` | **P1 (wait for C-06)** · Community abuse limits | Rate-limit `POST /api/community/visit`; owner can hide a review (or reviews need approval, per decision); tests | **Opus** | 1.5 | C-06 |
| `T-78` | **P1 (wait for C-01, C-02)** · Align limits & freeform board | Apply the owner's choice: web image limit (8 or 12) in `LIMITS` with a check for saved letters above the limit, or update CLAUDE.md; board either removed from docs (render kept for old letters) or brought back into the FR-19 editor | **Opus** | 2 | C-01, C-02 |

## Remaining Workload & Next Prompts for Claude
- **Claude Opus**: Stage 4 done (`T-38`, `T-41`, `T-36`). v2.0: `T-51`, `T-53`, `T-57`, `T-62`, `T-65`, `T-67`, `T-69`, `T-76`, `T-77`, `T-78`.
- **Claude Sonnet**: Stage 4 done (`T-39`, `T-40`). v2.0: `T-50`, `T-52`, `T-54`, `T-55`, `T-58`, `T-59`, `T-60`, `T-63`, `T-64`, `T-66`, `T-68`, `T-70` (wiring), `T-71`, `T-72`, `T-74`, `T-75`.
- **Project Owner**: `T-49`, `T-23A`, `T-23B`, `T-25`; v2.0 gates `T-56`, `T-61`, `T-73`; content `T-70`; decisions C-01 → C-12 in `docs/SRS.md` §7.
- **Post-Launch V1.8 (history)**:
  - ~~**Canva-style Smart Snap Guides**~~ ✅ done early on owner request (27/11/2026): `lib/editor/snap.ts` + `useSnapping` (drag, resize handles, equal spacing, Ctrl to bypass) and centre buttons in the toolbar.
  - ~~**Hybrid Freeform Web Block**~~ ✅ done early on owner request (27/11/2026) as section type `board` (3 sizes, max 3 per page), together with drag-to-reorder sections, web image size/zoom, web text scale and 6 more Vietnamese fonts. **Creating/designing boards was later removed from the editor (`f2d25de`); see SRS C-02.**
- **Next (owner)**: configure Supabase per `docs/REVIEW_OPUS.md` (T-41), run migrations `0003_accounts.sql` and `0004_site_reviews.sql`, set `NEXT_PUBLIC_SUPABASE_*`, answer SRS §7, then `T-56`, `T-23A`, `T-23B` (real sign-in flows), `T-76`, `T-25`.
