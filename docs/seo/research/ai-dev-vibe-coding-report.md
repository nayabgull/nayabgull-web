# AI developer and vibe coding: keyword and competitor report

- **Date:** 2026-11-30
- **Market:** United States, English
- **Scope:** research only. No pages, code, keyword-map.md or keywords.ts were changed.

## Sources
- **Google Keyword Planner:** location US, Nov 2025–Oct 2026.
  - Volume appears as ranges because the Ads account is inactive.
  - Bids are in PKR, the account currency.
  - The forecast plan used "All languages" because the language control was locked. The "Discover" check used English and returned the same volumes for the same keywords.
- **Ahrefs free Keyword Difficulty Checker:** country US.
- **Ahrefs free Website Authority Checker:** DR.
- **Google Search US:** gl=us, hl=en, pages 1–2.

## Summary
- **Keywords checked:** 65.
  - Group A: 32
  - Group B: 28
  - Group C: 5
- **KD:** Ahrefs gave a KD for 13 keywords. It returned "no data" for 25 keywords, including **every vibe-coding keyword**. Those are marked "KD pending".
- **Competitors:** 15 sites with DR 0–15 found in the top 20 of the SERPs checked.
  - Only 3 show a US signal on the page: anglebrackets.io, goalphaflow.com, octoglehire.com (mixed: GBP prices).
- **Biggest low-KD, hire-intent wins:**
  - hire ai engineer: 100–1K, KD 3
  - ai integration services: 100–1K, KD 10
  - hire ai developer: 100–1K, KD 15
  - chatgpt integration services and hire chatgpt developer: 10–100, KD 0
- **Biggest low-DR SERP:** "fix vibe coded app" has 5 sites with DR ≤15 in the top 20 (DR 0 to 15).

## Top hire keywords by group

| Group | Keyword | Volume (US) | Competition | KD |
|---|---|---|---|---|
| A | hire ai developer | 100–1K | Medium | 15 |
| A | hire ai engineer | 100–1K | Low | 3 |
| A | ai integration services | 100–1K | Low | 10 |
| A | generative ai development services | 100–1K | Low | 11 |
| A | ai developers for hire | 100–1K | Low | 24 |
| A | chatgpt integration services | 10–100 | Low | 0 |
| B | fix vibe coded app | 10–100 | High | pending |
| B | vibe code cleanup | 10–100 | Medium | pending |
| B | vibe coding developer | 10–100 | Low | pending |
| B | lovable developer | 10–100 | Low | pending |
| B | supabase developer | 10–100 | Medium | pending |
| C | claude code consultant | 10–100 | Low | pending |
| C | vibe coding consultant | 10–100 | Medium | pending |
| C | cursor consultant | no data | – | – |
| C | ai coding consultant | no data | – | – |
| C | ai coding setup for teams | no data | – | – |

## Learn-intent keywords (blog only, not for service pages)

| Keyword | Volume | KD / note |
|---|---|---|
| vibe coding | 100K–1M | KD not checked |
| what is vibe coding | 10K–100K | KD not checked |
| claude code training | 100–1K | KD pending |
| claude developer | 1K–10K | KD 94, navigational to Anthropic |
| openai developer | 1K–10K | KD 86, navigational |
| chatgpt developer | 100–1K | KD 76 |
| ai app developer | 100–1K | KD 44; the SERP is AI app builders |

## Recommended pages (proposal)

| # | URL | Primary | Why |
|---|---|---|---|
| 1 | /services/hire-ai-developer | hire ai developer (100–1K, KD 15) | Highest bid in the study (PKR 5,079–20,964). Secondaries: hire ai engineer (KD 3), freelance ai developer (KD 9), hire chatgpt developer (KD 0). |
| 2 | /services/ai-integration | ai integration services (100–1K, KD 10, Low comp) | Secondaries: chatgpt integration services (KD 0), generative ai development services (KD 11). **Check for overlap with the chatbot page.** |
| 3 | /services/fix-vibe-coded-app (conditional) | fix vibe coded app (10–100, KD pending) | KD can't be confirmed. The SERP has 5 DR ≤15 sites, mostly blogs, so a real service page is a gap. YoY +∞. |

- **Secondaries for existing pages:** claude code consultant. A DR 13 site ranks #1, so it fits a consulting section or the FAQ on page 1.
- **Blog only:** what is vibe coding, vibe coding, claude code training, and "fix or rebuild" posts that link to page 3.

## Top 3 actions
1. **Check cannibalization.** Compare the secondaries for pages 1–2 against keyword-map.md, especially "chatgpt integration services" vs the chatbot page.
2. **Build page 1 first** (/services/hire-ai-developer). It has the clearest KD-confirmed data. Add USD pricing, case studies and FAQPage schema.
3. **Confirm KD for "fix vibe coded app"** with a paid tool, or decide on page 3 from the SERP evidence. Start the backlinks: Claude partner hub, dev.to, Reddit answers.

## Data not available
- KD for 25 keywords. Ahrefs free said "no data", including all of Group B and C.
- Exact search volumes. Keyword Planner shows ranges only for an inactive account.
- Bids in USD. The account currency is PKR.
- Backlink sources for competitors. The free authority checker doesn't list them.
- Page audits for frontend.supply, hnflegacy.com, appmatictech.com, revex.agency, dev-hire.com and vibe-consult.com. Pages didn't load or weren't checked.
- DR for the "rag development services" SERP. Not checked because of time.
- "Taken by" mapping. There was no GitHub repo access in this session, so keyword-map.md wasn't read.

## Files
- ai-dev-keywords.csv: Groups A and C, with Keyword Planner data, KD and intent
- vibe-coding-keywords.csv: Group B
- ai-dev-vibe-coding-competitors.csv: DR 0–15 sites only
- ai-dev-vibe-coding-serp-notes.md: SERP top 20, PAA, entities, gaps
- content/briefs/: hire-ai-developer.md, ai-integration-services.md, fix-vibe-coded-app.md

## Lines to add to docs/seo/README.md
- `research/ai-dev-keywords.csv`: AI developer + AI coding consulting keywords (US, KP + Ahrefs KD, 2026-11-30)
- `research/vibe-coding-keywords.csv`: vibe coding rescue keywords (US, 2026-11-30)
- `research/ai-dev-vibe-coding-competitors.csv`: DR 0–15 competitors from Google US SERPs
- `research/ai-dev-vibe-coding-serp-notes.md`: SERP notes, PAA, gaps
- `research/ai-dev-vibe-coding-report.md` / `.pdf`: summary, recommendations, action plan
