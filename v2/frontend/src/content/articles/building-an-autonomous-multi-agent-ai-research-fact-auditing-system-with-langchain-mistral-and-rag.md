![Multi-Agent Research Hero Banner](multiagent-hero)

# Before We Start — Why Single-Prompt LLMs Fail at Deep Research

Ask ChatGPT or any standard LLM to write a comprehensive technical research report on a complex topic like *"Advances in Fusion Reactor Core Containment"*.

You will usually get a generic 5-paragraph summary. It will sound confident, but it will lack recent domain citations, suffer from knowledge cutoff gaps, miss critical technical nuances, and occasionally hallucinate plausible-sounding statistics.

Single-prompt LLMs fail at deep research for three fundamental reasons:
1. **No Real-Time Web Exploration**: They rely on static weights or basic un-sanitized web search snippets.
2. **No Factual Auditing Loop**: They lack a secondary agent to critique, verify, and score the output.
3. **Token Context Bloat**: Raw HTML pages clutter context windows with JavaScript scripts, CSS, and navigation headers.

To solve this, I built the **Multi-Agent AI Research & Fact-Auditing System** — an asynchronous multi-agent pipeline built on **LangChain**, **FastAPI**, **Mistral AI**, **Tavily**, **BeautifulSoup**, and **Pinecone / ChromaDB**.

This post breaks down the full architectural flow, real-time SSE streaming telemetry, RAG vector indexing, and key debugging insights.

---

## 1. Multi-Agent Architecture Overview

The system operates as an asynchronous pipeline governed by five specialized roles:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        User Input (Research Topic)                     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Search Agent (Tavily Parallel Indexer)                                │
│  Discovers top 5 high-authority domain URLs and content snippets      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Reader Agent (DOM Sanitizer & Web Scraper)                            │
│  Strips script/style/nav tags, normalizes text (max 3,000 chars)       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Writer Specialist (Synthesis Engine)                                  │
│  Drafts multi-section markdown paper with citation anchors             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Review Critic (Quality & Fact Auditor)                                │
│  Evaluates academic score (X/10), strengths, & areas to improve        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│  RAG Knowledge Ingestion Pipeline                                      │
│  RecursiveCharacterTextSplitter ➔ Mistral Embeddings ➔ Pinecone/Chroma │
└────────────────────────────────────────────────────────────────────────┘
```

### Tech Stack

| Component | Technology |
| :--- | :--- |
| **Agent Framework** | Python 3.13, LangChain |
| **LLM Provider** | Mistral AI (`open-mixtral-8x22b`) |
| **Search Engine API** | Tavily Search Client |
| **HTML Sanitizer** | BeautifulSoup4 (`bs4`) |
| **Vector DB (RAG)** | Pinecone Cloud (Primary) / ChromaDB (Local fallback) |
| **Embeddings** | `MistralAIEmbeddings` (`mistral-embed`) |
| **Streaming API** | FastAPI ASGI Server with Server-Sent Events (SSE) |

---

## 2. Technical Implementation & Agent Specialization

### Agent 1 — Search Agent (Tavily Parallel Indexer)
The Search Agent uses Tavily API to execute deep domain queries. Instead of grabbing raw HTML for 50 pages, it retrieves top 5 targeted results with clean 300-character normalized snippets.

```python
@tool
def web_search(query: str) -> str:
    """Search the web for recent and reliable technical information on a topic."""
    tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
    response = tavily.search(query=query, max_results=5, search_depth="advanced")
    
    results = []
    for item in response.get("results", []):
        results.append(f"Title: {item['title']}\nURL: {item['url']}\nSnippet: {item['content']}\n")
    return "\n---\n".join(results)
```

### Agent 2 — Reader Agent (DOM Sanitization & Scraping)
When given a target URL, raw scraping often yields 100KB+ of inline JavaScript, CSS styles, and navigation menus. The Reader Agent uses `BeautifulSoup` with explicit tag decomposition and strict timeout controls:

```python
@tool
def scrape_url(url: str) -> str:
    """Scrape and return clean text content from a given URL."""
    headers = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"}
    try:
        res = requests.get(url, headers=headers, timeout=8)
        soup = BeautifulSoup(res.text, "html.parser")
        
        # Decompose non-content nodes
        for element in soup(["script", "style", "nav", "footer", "header", "form"]):
            element.decompose()
            
        text = soup.get_text(separator=" ")
        clean_text = " ".join(text.split())
        return clean_text[:3000] # Cap text payload to avoid context bloat
    except Exception as e:
        return f"Error scraping URL: {str(e)}"
```

> 💡 **Simple Version:** If a website is a messy newspaper filled with ads, popups, and nav bars, the Reader agent cuts out only the core news article paragraph text and discards all the surrounding clutter.

### Agent 3 — Review Critic (Quality & Fact Auditor)
The Review Critic acts as an un-biased peer reviewer. It evaluates the draft report against strict qualitative standards and outputs structured feedback:

```text
Score: 8.5/10

Strengths:
- Clear separation between Tokamak core containment and Stellarator magnet design.
- Accurate citations of recent 2025 ignition benchmarks.

Areas to Improve:
- Provide more details on tritium breeding blanket material degradation.

One line verdict:
An exceptionally detailed and well-supported technical summary ready for publication.
```

---

## 3. Vector Storage & RAG Ingestion Pipeline

Once the final report is audited, the pipeline automatically ingests it into a RAG (Retrieval-Augmented Generation) knowledge base for future querying.

```python
def ingest_report_to_vectorstore(topic: str, report_text: str):
    # 1. Text Chunking
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["

", "
", " ", ""]
    )
    docs = text_splitter.create_documents(
        texts=[report_text],
        metadatas=[{"topic": topic, "timestamp": datetime.utcnow().isoformat()}]
    )
    
    # 2. Embedding Generation & Vector Store Indexing
    embeddings = MistralAIEmbeddings(model="mistral-embed")
    
    if os.getenv("PINECONE_API_KEY"):
        # Index to Pinecone Cloud
        vectorstore = PineconeVectorStore.from_documents(
            documents=docs,
            embedding=embeddings,
            index_name=os.getenv("PINECONE_INDEX_NAME")
        )
    else:
        # Fallback to local ChromaDB
        vectorstore = Chroma.from_documents(
            documents=docs,
            embedding=embeddings,
            persist_directory="./data/chroma_db"
        )
    return vectorstore
```

---

## 4. Real-Time Telemetry & SSE Streaming

Rather than making the user wait 45 seconds staring at a blank screen, the FastAPI backend (`server.py`) streams live execution logs via **Server-Sent Events (SSE)** over `/api/research`:

```python
@app.get("/api/research")
async def stream_research(topic: str):
    async def event_generator():
        # Pipeline generator yields state events
        for event in run_research_pipeline_generator(topic):
            event_type = event["type"] # e.g. "search_start", "scraped_data", "report_draft"
            data_payload = json.dumps(event["data"])
            yield f"event: {event_type}
data: {data_payload}

"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")
```

---

## 5. Real Engineering Bugs & Hard Lessons

### Bug 1 — Context Window Bloat from Un-sanitized Heavy SPAs
- **Symptom**: The Writer Agent crashed with `InvalidRequestError: maximum context length exceeded`.
- **Root Cause**: Scraped single-page application (SPA) websites returned 150KB of inline JSON-LD state scripts embedded inside `<script id="__NEXT_DATA__">` tags. Plain regex string stripping missed nested tags.
- **Fix**: Added explicit `soup(["script", "style", "nav", "footer"]).decompose()` calls before calling `get_text()`, and hard-capped clean text output to 3,000 characters.

### Bug 2 — SQLite Version Mismatch with ChromaDB on Linux Cloud
- **Symptom**: Local execution worked on macOS, but Render cloud deployment failed with `RuntimeError: Your system has SQLite 3.31.1, but Chroma requires SQLite >= 3.35.0`.
- **Root Cause**: Render Linux base image shipped with an older system SQLite library.
- **Fix**: Injected `pysqlite3` binary override at the top of `rag_store.py`:
  ```python
  __import__('pysqlite3')
  import sys
  sys.modules['sqlite3'] = sys.modules.pop('pysqlite3')
  ```

### Bug 3 — Critic Infinite Refinement Loop
- **Symptom**: The agent pipeline got stuck in an infinite loop where the Critic repeatedly requested minor stylistic updates.
- **Fix**: Implemented a hard limit of `max_iterations = 1` for the refinement pass, ensuring deterministic execution times.

---

## 6. Summary of Bugs & Resolutions

| Problem | Root Cause | Engineering Solution |
| :--- | :--- | :--- |
| **Context length exceeded** | Heavy inline `<script>` tags in DOM | Decomposition of script nodes + 3k char truncation |
| **ChromaDB SQLite error** | Linux system SQLite version too old | Injected `pysqlite3` override into `sys.modules` |
| **Infinite agent loop** | Critic repeatedly requesting minor edits | Added max iteration cap and terminal score threshold |
| **Pinecone connection timeout** | Cloud API socket latency on startup | Implemented local ChromaDB automatic fallback |

---

## 7. Key Takeaways & Resources

- **DOM Sanitization is non-negotiable for AI scraping**: Never feed raw web markup into an LLM without decomposing scripts and styles first.
- **SSE Streaming improves UX dramatically**: Streaming intermediate agent states keeps users engaged during long multi-step workflows.
- **Hybrid Cloud/Local RAG fallbacks ensure uptime**: Designing local ChromaDB fallback ensures vector search works even when cloud vector services are unreachable.

- **GitHub Repository**: [github.com/shlokbam/Multi_Agent_AI_Research_System](https://github.com/shlokbam/Multi_Agent_AI_Research_System)
- **Tavily API Specs**: [tavily.com](https://tavily.com)
