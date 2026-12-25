![DailyDiff Hero Banner](dailydiff-hero)

# Before We Start — Why I Built This

Every morning as a software developer, I faced the same routine: opening Hacker News, GitHub Trending, Dev.to, and Twitter, wading through hundreds of clickbait articles, 15-minute AI wrappers, and rehashed marketing posts just to find 2 or 3 genuine engineering updates.

I wanted an automated system that operated under one strict philosophy: **"We scan the noise, five things survive."**

So I built **DailyDiff** — an autonomous multi-agent tech research and editorial team powered by **LangGraph**, **FastAPI**, **Vite + React**, and **Brevo**. It runs on a scheduled cron workflow (Mon, Wed, Fri at 03:30 UTC), ingests raw signals from across the web, sanitizes and verifies technical claims, evaluates developer utility, compiles a sharp 5-item briefing, and emails it directly to subscribers.

This post breaks down the entire system architecture, the 7-agent LangGraph workflow, multi-LLM resiliency, real engineering bugs, and how it was deployed live at `dailydiff.in`.

---

## 1. System Architecture & The 7-Agent Graph

DailyDiff is built as a Directed Acyclic Graph (DAG) using **LangGraph**. Unlike simple chain-of-thought prompts, LangGraph allows stateful agent nodes to read from and write to a shared thread state dictionary (`AgentState`).

Here is the high-level system architecture:

```text
               ┌──────────────────────────────────────────┐
               │    Scout Agent (Multi-Source Scraper)    │
               │  Hacker News API • Dev.to • GitHub API   │
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │  Skeptic Agent (Deduplication & Hype)    │
               │  History JSON check + Zero-shot LLM filter│
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │    Research Agent (DOM Crawler & Docs)   │
               │  Fetches raw READMEs & release notes     │
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │  Verifier Agent (Fact & Claim Checker)   │
               │  Cross-checks assertions against source  │
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │     Analyst Agent (Developer Utility)    │
               │  Assigns: WATCH, INTEGRATE, or READ      │
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │   Editor Agent (ELI5 & TL;DR Compiler)   │
               │  Trims jargon & formats top 5 briefing   │
               └────────────────────┬─────────────────────┘
                                    │
                                    ▼
               ┌──────────────────────────────────────────┐
               │    Publisher Agent (Archive & Dispatch)  │
               │  Git CMS save + Brevo API email dispatch │
               └──────────────────────────────────────────┘
```

### Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Agent Orchestration** | Python 3.12, LangGraph, LangChain |
| **Primary AI Engine** | Mistral AI (`open-mixtral-8x22b` / `mistral-small-latest`) |
| **Fail-safe AI Fallback** | Google Gemini (`gemini-3.5-flash`) |
| **Web Service API** | FastAPI, Uvicorn, Pydantic |
| **Database** | SQLite locally, Neon Cloud Postgres in production |
| **Email Dispatcher** | Brevo REST API v3 (custom domain `briefs@dailydiff.in`) |
| **Frontend Client** | Vite + React with custom glassmorphism design tokens |
| **Automation** | GitHub Actions (`thrice_weekly_brief.yml` cron) |

---

## 2. Deep Dive into Agent Specialization

Each node in the LangGraph network operates with a single responsibility and clean input/output contracts.

### Node 1 — Scout Agent (Multi-Source Ingestion)
The Scout node pulls technical signals from three primary channels:
1. **Hacker News**: Fetches the top 30 item IDs via Firebase REST API (`/v0/topstories.json`) and extracts titles, URLs, and score metadata.
2. **Dev.to Feed**: Scrapes trending backend and system design RSS feeds.
3. **GitHub Releases API**: Queries release tag metadata for major core frameworks (`react`, `next.js`, `fastapi`, `tailwindcss`, `django`, `go`).

```python
async def fetch_hn_top_stories(limit: int = 30) -> list[dict]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get("https://hacker-news.firebaseio.com/v0/topstories.json")
        story_ids = res.json()[:limit]
        tasks = [client.get(f"https://hacker-news.firebaseio.com/v0/item/{sid}.json") for sid in story_ids]
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        return [r.json() for r in responses if hasattr(r, 'status_code') and r.status_code == 200]
```

### Node 2 — Skeptic Agent (Deduplication & Hype Filter)
Raw scraped links contain massive duplicates and low-effort promotional posts. The Skeptic node runs a two-tier filtering strategy:
- **Algorithmic Deduplication**: Normalizes URLs and checks against `data/history.json` (archived past briefings).
- **Hype Filter**: Passes candidates through a zero-shot classification prompt to discard marketing fluff, non-technical opinion pieces, and speculative financial news.

> 💡 **Simple Version:** The Scout agent gathers everything like a net thrown in the ocean. The Skeptic agent immediately throws back 80% of the catch — discarding duplicates, advertisements, and sensational clickbait before any heavy processing happens.

### Node 3 & 4 — Research & Verifier Agents
- **Research Agent**: Visits target URLs, strips boilerplate script/nav markup, and extracts the core technical content or README text.
- **Verifier Agent**: Reads technical assertions (e.g. *"Reduces memory by 40%"* or *"Supports zero-copy deserialization"*) and cross-references them against raw release notes or benchmark documentation.

### Node 5 & 6 — Analyst & Editor Agents
- **Analyst Agent**: Evaluates direct utility for working software engineers, categorizing each item into an actionable verdict:
  - `INTEGRATE`: Production-ready tool or critical security update.
  - `WATCH`: Promising technology worth tracking.
  - `READ`: Foundational architecture paper or engineering postmortem.
- **Editor Agent**: Enforces **ELI5** (Explain Like I'm 5) readability standards, limits output to a maximum of $\le 5$ curated items, and prepends a bold 1-sentence **TL;DR** summary.

---

## 3. Resiliency Engineering: The Multi-LLM Fallback Engine

Relying on a single LLM API provider in an automated cron environment is risky due to rate limits (`HTTP 429`), temporary server outages (`HTTP 500/503`), or context window timeouts.

To guarantee 99.9% pipeline execution success, I built a custom **`MistralToGeminiFallback`** wrapper class:

```python
class MistralToGeminiFallback:
    def __init__(self, primary_client, fallback_client):
        self.primary = primary_client
        self.fallback = fallback_client

    async def generate(self, prompt: str, system_prompt: str) -> str:
        try:
            # Primary execution via Mistral AI
            response = await self.primary.ainvoke([
                SystemMessage(content=system_prompt),
                HumanMessage(content=prompt)
            ])
            return response.content
        except Exception as err:
            logger.warning(f"[FAILOVER] Mistral API failed ({err}). Rerouting request to Gemini Flash...")
            # Automatic failover to Google Gemini
            response = await self.fallback.ainvoke([
                SystemMessage(content=system_prompt),
                HumanMessage(content=prompt)
            ])
            return response.content
```

> 💡 **Simple Version:** Imagine hiring a primary editor (Mistral). If Mistral gets stuck in traffic or doesn't pick up the phone, the system instantly hands the draft to a back-up editor (Gemini) without crashing the pipeline.

---

## 4. Real Engineering Bugs & Hard Lessons

Building an autonomous editorial pipeline triggered several subtle production bugs:

### Bug 1 — Silent Webhook Failures from GitHub Actions
- **Symptom**: The GitHub Actions runner completed with exit code 0, but no emails were dispatched to subscribers.
- **Root Cause**: The runner sent a HTTP POST request to Render backend `/api/notify-subscribers`, but because the endpoint lacked proper header authentication, Render quietly returned `401 Unauthorized`. GitHub Actions curl ignored the 401 response status code because `--fail` flag wasn't set.
- **Fix**: Added a custom secret header `X-Auth-Token: <NOTIFY_SECRET_TOKEN>` verified by FastAPI security dependencies, and added `-f` (`--fail`) to the curl command in `.github/workflows/thrice_weekly_brief.yml`.

### Bug 2 — Brevo vs Gmail SMTP TLS Handshake Timeout
- **Symptom**: Local email dispatch worked via Gmail SMTP (`smtp.gmail.com:587`), but failed on Render production servers with `socket.timeout`.
- **Root Cause**: Render free-tier instances block outbound SMTP port 587 to prevent spam abuse.
- **Fix**: Switched email dispatching from raw SMTP sockets to **Brevo v3 REST API over HTTP/443** using `httpx.AsyncClient`. HTTP requests pass cleanly through cloud firewalls without socket blocks.

### Bug 3 — Deduplication State Explosion
- **Symptom**: The same Hacker News discussion was included twice in consecutive briefings if shared via different URLs (e.g. `https://news.ycombinator.com/item?id=12345` vs `https://example.com/blog?utm_source=hn`).
- **Root Cause**: String equality check on raw URLs failed due to tracking parameters.
- **Fix**: Built a URL canonicalization utility that strips tracking parameters (`utm_*`, `ref`, `source`) and normalizes domain names before hashing.

---

## 5. Summary of Bugs & Resolutions

| Problem | Root Cause | Engineering Solution |
| :--- | :--- | :--- |
| **Silent GHA webhook failure** | 401 response swallowed by curl | Added `X-Auth-Token` validation + `curl -f` fail-on-error flag |
| **Render SMTP timeout** | Port 587 blocked on cloud provider | Replaced raw SMTP with Brevo HTTP REST API v3 |
| **Duplicate article inclusions** | Tracking parameters in URLs (`utm_source`) | Canonicalized URLs and normalized domain hashes |
| **LangGraph concurrent state overwrite** | Parallel nodes mutating list state | Used `Annotated[list, operator.add]` operator reducers |

---

## 6. What I'd Do Differently & Key Takeaways

1. **Implement RAG for Past Briefings**: Allow subscribers to ask questions across all past briefing archives using vector embeddings.
2. **Dynamic Topic Personalization**: Let users select tags (`AI`, `DevOps`, `Frontend`, `Rust`) to receive customized briefing variants.
3. **Automated E2E Testing**: Add mock HTTP fixtures for Hacker News and GitHub APIs in pytest to test pipeline runs without burning LLM API tokens.

### Key Takeaways
- **Multi-agent state machine design**: Breaking complex tasks into discrete agents with strict Pydantic inputs/outputs is infinitely easier to debug than single long prompts.
- **LLM failover wrappers are essential**: Production AI workflows must handle 429/500 errors gracefully with automated fallback providers.
- **Always verify HTTP status codes in CRON jobs**: Never assume a curl command succeeded just because the container didn't crash.

---

## 7. Resources & Links

- **Live Briefing Dashboard**: [https://dailydiff.in](https://dailydiff.in)
- **GitHub Repository**: [github.com/shlokbam/DailyDiff](https://github.com/shlokbam/DailyDiff)
- **LangGraph Documentation**: [langchain-ai.github.io/langgraph](https://langchain-ai.github.io/langgraph/)
- **Brevo API v3 Specs**: [developers.brevo.com](https://developers.brevo.com/)
