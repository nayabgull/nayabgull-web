# Quality Gates & CI/CD — red means stop

The CI pipeline exists **from day one**, before any page is built.
If any gate fails, the PR cannot merge and nothing deploys to production. No exceptions.

## 1. Build order (first tasks of the project)

1. Tooling: Prettier, ESLint (`--max-warnings=0`), TypeScript strict, commitlint, Husky + lint-staged.
2. Test harness: Vitest, Playwright (3 engines), axe-core, Lighthouse CI config.
3. Audit scripts: `scripts/audit-seo.ts`, `scripts/audit-content.ts`, `scripts/check-cannibalization.ts`, link check.
4. GitHub Actions workflows + branch protection.
5. Only then: pages and content.

## 2. Pipeline (`.github/workflows/ci.yml`)

Runs on every pull request and on every push to `main`. Node 24.22.1+, pnpm with cache, `--frozen-lockfile`.

| Stage | Job | Fails when |
| --- | --- | --- |
| 1 · Static (parallel) | `lint` | Any ESLint error **or warning** |
| | `format` | `prettier --check` finds a diff |
| | `typecheck` | Any `tsc` error |
| | `commitlint` | A commit message breaks conventional-commit format |
| | `secrets` | gitleaks finds a secret |
| | `deps` | `pnpm audit --audit-level=high` finds an issue; a dependency's licence is not on the allow-list in `scripts/check-licenses.ts` |
| | `sast` | Semgrep OSS (`p/ci`, `p/typescript`, `p/react`, `p/nextjs`, `p/secrets`) reports any finding |
| 2 · Unit | `unit` | Any failing test; coverage below **90%** for `lib/**`, **80%** overall |
| 3 · Build | `build` | `pnpm build` fails or prints a warning about missing metadata/images |
| | `bundle` | Per route (gzip): framework chunks (react-dom, Next.js runtime, Turbopack runtime) > **135 KB**; app-owned first-load JS > **30 KB**; total first-load JS > **165 KB**; total grows > **10 KB** vs `main` |
| 4 · Preview checks (against the Vercel preview URL or `pnpm start`) | `e2e` | Any Playwright test fails in Chromium, Firefox or WebKit |
| | `responsive` | Horizontal overflow, overlapping elements, clipped text or a visual diff > **0.1%** at any viewport in `frontend.md` |
| | `a11y` | **Any** axe-core violation (all impact levels) on any route, light and dark theme |
| | `lighthouse` | Any budget below is missed (median of 3 runs) |
| | `seo-audit` | Any rule in `seo.md` fails on any URL |
| | `content-audit` | Any rule in `content.md` fails on any page |
| | `cannibalization` | Two pages share a primary keyword, a keyword (primary or secondary) is targeted on more than one page, `lib/seo/keywords.ts` differs from `docs/seo/keyword-map.md`, or a page has none registered |
| | `links` | Any broken internal or external link |
| | `structured-data` | Any JSON-LD block fails schema validation |
| 5 · Deploy | `deploy` | Runs only on `main` after all jobs pass; then post-deploy smoke test; on failure → Vercel instant rollback |

### Lighthouse budgets (mobile and desktop, every page template)

| Metric | Budget |
| --- | --- |
| Performance | ≥ 95 mobile, ≥ 98 desktop |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| LCP | ≤ 2.0 s |
| CLS | ≤ 0.05 |
| TBT (INP proxy) | ≤ 150 ms |
| FCP | ≤ 1.5 s |
| Total page weight | ≤ 1 MB (homepage ≤ 1.2 MB) |

### Scheduled jobs

- **Nightly** (`nightly.yml`): Lighthouse + SEO audit + content audit + link check against **production**; opens a GitHub issue on any failure.
- **Weekly**: Dependabot PRs (grouped). Dependabot alerts and security updates are on. Static analysis runs on every PR in the `sast` job.

## 3. Branch protection on `main`

- All jobs above are **required** status checks.
- Pull request required; 1 approval (self-review allowed); conversation resolution required.
- Linear history, no force pushes, no deletions, admins included.
- Stale approvals dismissed on new commits.

## 4. CMS content cannot bypass the gates

Content saved in Payload never goes through a PR, so the **same rules run inside Payload**:

- `lib/content/*` and `lib/seo/*` validators are shared by CI scripts and Payload `validate` / `beforeChange` hooks.
- A document that fails a hard rule **cannot be published** (draft save allowed, publish blocked, error shown to the editor).
- Publishing triggers on-demand revalidation, then the nightly production audit re-checks everything.

## 5. Rules for Claude

- Run `pnpm verify` before saying a task is done. Paste the summary.
- If a gate fails, fix the cause. Never mute the check.
- Never add `// @ts-ignore`, `eslint-disable`, `test.skip`, `.only`, Lighthouse `warn` instead of `error`, or `continue-on-error` in workflows.
- A threshold changes only after Nayab approves it in chat; record the reason in this file.

## 6. Approved changes log

- **2026-10-23:** CodeQL replaced by Semgrep OSS while the repo is private (approved by Nayab 2026-10-23). Reason: CodeQL and dependency-review need GitHub Advanced Security on private repos.
- **2026-10-23:** `deps` checks licences with `license-checker-rseidelsohn` and an allow-list instead of `dependency-review-action`, for the same reason (approved by Nayab 2026-10-23).
- **2026-10-23:** `cannibalization` also fails when a secondary keyword is targeted on more than one page (approved by Nayab 2026-10-23).
- **2026-10-23:** On macOS 12, `pnpm verify` reports the Playwright stages (bundle, e2e, responsive, a11y, lighthouse) as SKIPPED, never as passed. Playwright 1.64 has no browsers for macOS 12. Those stages run in full in GitHub CI and Claude Code cloud. Visual baselines are created only on Linux (approved by Nayab 2026-10-23).
- **2026-10-23:** `bundle` budget split into framework ≤ 135 KB, app-owned ≤ 30 KB and total ≤ 165 KB first-load JS per route (gzip), growth vs `main` ≤ 10 KB unchanged (approved by Nayab 2026-10-23). Reason: the original 120 KB total predates Next.js 16. Measured on a bare Next.js 16.4.2 + React 19.3 page (one `<h1>`, no client components): 131.7 KB gzip (react-dom 70.1, Next.js runtime 48.4, React core 5.9, Turbopack runtime 3.8, route chunk 3.4). Framework chunks are the `rootMainFiles` in `.next/build-manifest.json`; the 135 KB cap fails the check when a dependency update grows them past it. Lighthouse budgets are unchanged.
- **2026-10-23:** `deps`: pnpm override `@puppeteer/browsers` → 3.2.6 (approved by Nayab 2026-10-23). Reason: `extract-zip` ≤ 2.0.1 (GHSA-jmr9-qjv8-65gv, GHSA-7pqw-9j4j-h8q3, high) has no patched release on npm; `@puppeteer/browsers` 3 no longer uses it. `pnpm lhci` verified end-to-end (mobile + desktop) with the override.
- **2026-10-23:** `@puppeteer/browsers` 3.2.6 declares `proxy-agent >=8.0.1` as an **optional** peer, while `@lhci/cli` installs 6.5.0, so `pnpm peers check` reports one unmet optional peer. Accepted (approved by Nayab 2026-10-23): it is only used to download browsers through a proxy, which Lighthouse CI never does, and no gate checks peers.
- **2026-10-23:** Visual baselines are generated by `update-snapshots.yml` in the CI Playwright container when the `update-snapshots` label is added to a PR; it commits them to `snapshots/<branch>` and opens a review PR instead of uploading an artifact (approved by Nayab 2026-10-23).
- **2026-10-23:** `build` accepts exactly one Next.js line: `⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache` (whole-line match in `lib/build/build-warnings.ts`; every other warning still fails). Reason: GitHub Actions caches are scoped per PR ref, so the first build of every new PR (for example the snapshots PR) has no `.next/cache`; the warning is about CI caching speed, not code quality. The `.next/cache` restore/save steps stay (approved by Nayab 2026-10-23).
- **2026-10-24:** `deps`: pnpm override `chromium-bidi` → 157.0.8090-0 (approved by Nayab 2026-10-24). Reason: advisory GHSA-mrhx-c7xc-m3w5 (high, zod < 4.6.6) on the path `@lhci/cli 0.15.1 → lighthouse 12.6.1 → puppeteer-core 24.43.1 → chromium-bidi 14.0.0 → zod 3.25.76`; zod 3 has no patched release and chromium-bidi 14 requires zod ^3. chromium-bidi 157.0.8090-0 is the version puppeteer-core 25 uses and depends on zod ^4.6.5 (resolves to a patched 4.x). `@lhci/cli` 0.15.1 is the latest release and still ships lighthouse 12, so it cannot be upgraded instead. Lighthouse talks to Chrome over CDP, not WebDriver BiDi; CI `lighthouse` (mobile + desktop) is the proof. Remove when @lhci/cli ships lighthouse 13.
- **2026-11-05:** `deps`: `WTFPL` added to the licence allow-list in `scripts/check-licenses.ts` (approved by Nayab 2026-11-05). Reason: permissive licence, pulled in by Payload CMS via `sanitize-filename` → `truncate-utf8-bytes`; no alternative without dropping Payload.
- **2026-11-05:** `deps`: pnpm overrides `dompurify` → 3.4.17 and `happy-dom` → 21.0.4 (approved by Nayab 2026-11-05). Reason: dompurify <3.4.17 (GHSA-cg2g-xh64-v4q7 critical, GHSA-mrv2-3pqr-j5jr high) comes in through `@payloadcms/ui` → `monaco-editor`; happy-dom <=21.0.3 (GHSA-834v-8h66-3h79, GHSA-c8p4-j97h-3vg8, high) comes in through `@lexical/headless` and vitest. Both are fixed in the pinned versions. Remove when the upstream packages ship patched ranges.
- **2026-11-17:** `lighthouse`: the `noindex, follow` legal pages (`NOINDEX_ROUTES`: /privacy-policy, /terms) run in a separate Lighthouse CI pass with only the `is-crawlable` audit skipped (approved by Nayab 2026-11-17). Reason: `noindex` is required on them by `seo.md` §7, and Lighthouse scores a noindex page as "not crawlable", so their SEO category could never reach 100 (it was 0.66). Every other audit, the SEO category ≥ 100 and every budget still apply to them; indexable routes are unchanged. `tests/unit/perf/lighthouserc.test.ts` keeps the route lists in sync with `lib/seo/routes.ts`.
- **2026-11-17:** `bundle`: a route that does not exist on the base branch (it answers 404 or 410 when `main` is measured as the baseline) gets no baseline, so the "growth vs `main`" rule does not apply to it (approved by Nayab 2026-11-17). Reason: a page added in a PR was compared with a missing page and failed with "+140.2 KB growth" at 140.2 KB total. The per-route budgets (framework ≤ 135 KB, app-owned ≤ 30 KB, total ≤ 165 KB) still apply to the new route, and growth ≤ 10 KB still applies to every route that exists on the base. Logic: `existsOnBase` in `lib/perf/bundle-budget.ts`.
- **2026-11-18:** `lighthouse`: `throttlingMethod: "devtools"` for the mobile and desktop runs (median of 3), instead of Lighthouse's default simulated throttling (Lantern) (approved by Nayab 2026-11-18). Every budget is unchanged. Reason: Lantern counts every request that finished before the observed first paint in LCP, and on the CI machine all framework JS (~150 KB) downloads before the hero text paints (observed LCP 88–127 ms), so simulated mobile LCP was the time to download that JS on slow 4G whatever the page did. Before (simulated, run 44138700065): mobile LCP 2370–2524 ms on every page. With devtools throttling alone (run 44155772254): LCP 1906–1933 ms, but FCP 1906–1933 ms (budget 1.5 s) and CLS 0.11–0.14 on three pages. After also inlining the site CSS (`experimental.inlineCss`) and giving Sora headings a size-adjusted fallback that exists on Linux and Android (run 44168492912): mobile FCP = LCP 1407–1491 ms, CLS ≤ 0.011, every mobile and desktop budget met. `scripts/lhci.ts` prints the LCP element, phases, script timings and layout shifts for every mobile URL (`lib/perf/lcp-report.ts`). We may switch to the Vercel preview URL once the main Vercel project exists.
- **2026-11-18:** `deps`: `pnpm audit` ignores exactly one advisory, GHSA-fc5q-39xc-vjpf (picomatch <=4.0.7, high, ReDoS through crafted extglob patterns), via `auditConfig.ignoreGhsas` in `pnpm-workspace.yaml` (approved by Nayab 2026-11-18). Reason: the patched picomatch 4.0.8 is not published on npm (latest is 4.0.7), so no override is possible, and the advisory blocked every PR. In production dependencies picomatch is reached only through payload > json-schema-to-typescript > tinyglobby, which Payload loads only in its `generate:types` CLI and never in the server runtime (Payload's own `dist/index.js` keeps it out of the runtime); all glob patterns in the project are static. Every other advisory still fails the job. Guard: `lib/security/audit-ignores.ts` documents the ignore, and `pnpm audit:ignores` (CI `deps` job and `pnpm verify`) fails as soon as picomatch 4.0.8 is published, or if an ignore is undocumented. Then remove the ignore and add the override `picomatch@<4.0.8: 4.0.8`.
- **2026-11-22:** the uniqueness check (content.md §7) ignores text inside shared `<form>` controls, because the lead form is site chrome, not page copy. Threshold unchanged at 20% (approved by Nayab 2026-11-22). Measured before the change: `/privacy-policy` ↔ `/terms` shared 21.7% with the form text and 15.4% without it.
- **2026-11-25:** Launch release (`feature/launch-release`, approved by Nayab 2026-11-25, this task only): Claude may wait for CI runs to finish and re-run jobs that fail on network flakes (Google Fonts download, external links). This overrides the "no watchers" rule in CLAUDE.md §9 for the launch release only; no check, threshold or test changed.
- **2026-11-25:** Launch release: Claude may add the `update-snapshots` label to the release PR and merge the snapshots PR it creates into `feature/launch-release` after reviewing the screenshots (375, 768, 1440 px, light and dark) (approved by Nayab 2026-11-25). The 0.1% visual-diff threshold is unchanged.
- **2026-11-25:** `seo-audit` now also enforces the seo.md §4 [CI] rule that was not checked before: every page within 3 clicks of the homepage and no orphan pages (`lib/seo/link-graph.ts`, link graph from every crawled page, header and footer included). This adds a check; no threshold changed.
- **2026-12-02:** Voice: "we/our" for the whole site (approved by Nayab 2026-12-02). Pages switch in stages: homepage and AI automation pages first; until a page is updated it may still use "I". `tests/unit/content/brand-voice.test.tsx` checks each page against its own voice; no threshold changed.
- **2026-12-02:** `deps`: pnpm overrides for advisories published on 2026-12-02 (approved by Nayab 2026-12-02). Each override uses a patched release that is on npm and older than pnpm's `minimumReleaseAge`; no advisory is ignored. Remove each override once its parent packages ship the patched range.
  - `cross-spawn@>=7.0.0 <7.1.0` → 7.1.2. GHSA-ghv9-86vm-4v8m (critical, command injection on Windows when spawning batch files). Path: `eslint > cross-spawn` and the ESLint plugins (44 paths, dev only).
  - `ws@>=8.0.0 <8.23.0` → 8.23.1. GHSA-37g9-w4hg-h9qr (high, memory exhaustion through unbounded automatic pong replies). Path: `@payloadcms/db-postgres > payload > ws` and other Payload packages (17 paths, server runtime).
  - `ws@>=7.0.0 <7.5.14` → 7.5.14. Same advisory, 7.x line. Path: `@lhci/cli > lighthouse > ws` (dev).
  - `tar@<8.0.2` → 8.0.4. GHSA-25mm-r35j-6hgm, GHSA-mhqm-9wj8-w7r4, GHSA-jmj2-9c5q-vw73, GHSA-hqgx-p3r3-2cfg, GHSA-gvrf-jx37-rjv5, GHSA-6wwr-g865-f46r, GHSA-4pf9-5fpx-xmr6, GHSA-3wwj-8j6r-q339, GHSA-98v3-7xjr-fg83, GHSA-wpwg-r92p-fjjh, GHSA-rgjp-p5j7-w36x, GHSA-qv2w-fc3h-pm27, GHSA-mpg7-vg3p-wc3m, GHSA-ffhw-4r4q-5cwv, GHSA-7c32-79xj-j3jp, GHSA-72fp-85cc-g945, GHSA-ph3c-p786-j4rp (high, symlink escapes, PAX header parsing, resource exhaustion). Path: `license-checker-rseidelsohn > @npmcli/arborist > pacote` and `node-gyp` (dev only). The patched line is tar 8 (a major version; it still ships CommonJS, and `pnpm audit:licenses` passes with it). 8.0.4, not 8.0.5: 8.0.5 was published hours earlier and pnpm's release-age safeguard stays on (no `minimumReleaseAgeExclude`).
  - The 7 remaining advisories are moderate, below the `--audit-level=high` gate. `pnpm peers check` reports the same two unmet peers as `main` (`proxy-agent`, accepted 2026-10-23, and `esbuild` for vite).
- **2026-12-02:** The shared lead form is site chrome, like the header and footer (approved by Nayab 2026-12-02). Links inside a `<form>` do not count toward the 3–8 internal links of seo.md §4 (`links` in `lib/seo/snapshot.ts`), and per-page maximum word counts use the copy outside the form (`copyParagraphs`, `copyText`). Reason: the required consent checkbox links the Privacy Policy and Terms, which put 16 pages at 9–10 links and 6 pages 3–95 words over their own maximum. The 3–8 range, every word range and minimum word counts (full page text) are unchanged; the form's links are still checked by `audit:links` and the link graph.
- **2026-12-02:** `seo-audit` link graph: pages reached only by a redirect (`REDIRECT_ONLY_ROUTES` in `lib/seo/routes.ts`, today only `/thank-you` after the quote form) need no incoming link and no click depth (approved by Nayab 2026-12-02). Reason: linking a thank-you page would let visitors open it without sending the form. Every other noindex check (robots, sitemap, title, canonical, headings, security headers, Lighthouse noindex pass) still applies to it, navigation and blog posts may never link to it, and every other page keeps the orphan and 3-click rules.
- **2026-12-02:** Review cycle PR 1–5 (`fix/lead-form-thank-you`, `chore/admin-branding-footer`, `feature/homepage-redesign` and the two later PRs of this cycle; standing approval by Nayab 2026-12-02): Claude may add the `update-snapshots` label to these PRs, review the snapshots PR (375, 768, 1440 px, light and dark) and merge it into the PR branch, wait for CI runs to finish, and re-run jobs that fail on network flakes (Google Fonts download, external links). This overrides the "no watchers" rule in CLAUDE.md §9 for these PRs only. No check, threshold or test changes; merging into `main` stays with Nayab.
- **2026-12-02:** New page type `case-study-hub` for `/case-studies` (approved by Nayab 2026-12-02). Reason: the "Hub" row in seo.md §10 (1,500 words, `Service` schema, 8+ FAQs) is for service hubs; a list of case studies is not a service page. The new type has no minimum word count and requires `CollectionPage` instead of `Service`; every other SEO and content rule (title, meta, H1/H2 keyword, readability, density, links 3–8, uniqueness) still applies. Its primary keyword is the brand keyword "nayab gull case studies". The hub is `noindex, follow`, out of the sitemap and out of the menu until the first case study is published. No threshold changed.
- **2026-12-02:** `lighthouse`: the case study hub `/case-studies` runs in the noindex Lighthouse pass (only `is-crawlable` skipped, every other audit, the SEO category ≥ 100 and every budget unchanged) while it is `noindex, follow`, and moves to the indexable pass on its own once the first case study is published (approved by Nayab 2026-12-02). Reason: the hub is noindex until a case study exists (seo.md §10), so "is-crawlable" could never pass there, and leaving it out left the template without Lighthouse coverage. `scripts/lhci.ts` fetches each CMS route before the runs and reads its robots meta tag and `X-Robots-Tag` (`lib/perf/lighthouse-routes.ts`); `tests/unit/perf/lighthouserc.test.ts` covers both states.
- **2026-12-03:** `responsive`: the visual snapshot comparison (diff > 0.1%) runs only in Chromium, portrait, at 375, 768 and 1440 px, light and dark; the threshold is unchanged (approved by Nayab 2026-12-03). Layout checks (horizontal overflow, overlapping elements, clipped text, 44 px tap targets) stay on the full viewport matrix in Chromium, Firefox and WebKit. Reason: 1,450 baseline PNGs (25 viewports × 2 themes × 3 browsers) made every snapshot PR huge, and the same layout defects are already caught by the layout checks. Baselines for other browsers and widths were deleted (no history rewrite). Logic: `hasVisualSnapshot` in `tests/responsive/viewports.ts`; `update-snapshots.yml` runs `--project=chromium`.
- **2026-12-03:** Working cycle after PR 64 (approved by Nayab 2026-12-03): GitHub CI is the full `pnpm verify` for these PRs. Claude runs locally only typecheck, lint, format check, unit tests and the tests directly related to the change. No check or threshold changes; every CI job is still required on `main`.
- **2026-12-11:** `deps`: the pnpm override `dompurify` moves from 3.4.17 to 3.5.0 (`dompurify@<3.5.0: 3.5.0`; approved by Nayab 2026-12-11). Reason: advisory GHSA-hrxw-jjj6-2g2j (dompurify <3.5.0) on the path `@payloadcms/ui > monaco-editor > dompurify` failed the `deps` job on every PR. 3.5.0 was published 2026-11-22, older than pnpm's `minimumReleaseAge`, so the release-age safeguard stays on. No advisory is ignored. Remove when `@payloadcms/ui` / `monaco-editor` ship the patched range.
