![MCP Model Context Protocol Hero](mcp-hero)

# Why MCP Caught My Attention

Whenever I tried connecting AI models to local databases, API services, or custom scripts, I had to write custom function calling code for every single platform. If I wanted the same tool in Claude Desktop, Cursor IDE, or a custom Python chatbot, I had to rewrite the integration over and over again.

Anthropic's **Model Context Protocol (MCP)** solves this by introducing an open standard for AI connectivity — essentially acting like **USB-C for AI applications**.

To understand how MCP works under the hood, I built a hands-on repository: **`MCP--Model-Context-Protocol-`**. I created custom **FastMCP** tool servers in Python and built a full-stack **Streamlit AI Assistant & MCP Client** (`ChatBot`).

---

## Understanding the MCP Architecture

MCP uses a clean client-server setup:

```text
 ┌───────────────────────────────────────────────────────────────────────────┐
 │                                 MCP HOST                                  │
 │       (Streamlit ChatBot Client / Claude Desktop / Cursor IDE)            │
 └─────────────────────────────────────┬─────────────────────────────────────┘
                                       │
                         JSON-RPC 2.0 (Stdio / SSE)
                                       │
                                       ▼
 ┌───────────────────────────────────────────────────────────────────────────┐
 │                                MCP SERVER                                 │
 │     (emailmd API Server / SQLite Expense Tracker / Custom Tools)          │
 └───────────────────────────────────────────────────────────────────────────┘
```

The protocol relies on three core primitives:

1. **Tools**: Functions the AI model can execute (e.g. `render`, `lint`, `read_docs`, `add_expense`).
2. **Resources**: Read-only data streams attached to context (e.g. database schemas, file logs).
3. **Prompts**: Reusable prompt templates exposed by the server.

---

## My `emailmd` AI Assistant & Streamlit MCP Client (`ChatBot`)

Inside the repository's `ChatBot` folder, I built an interactive web assistant that acts as a live **MCP Client**:

- **Stack**: Python 3.13, LangChain, LangGraph, LangSmith, ChatMistralAI, Streamlit, and the MCP Python SDK.
- **Connected Server**: Linked to the live `emailmd` MCP endpoint ([`https://www.emailmd.dev/api/mcp`](https://www.emailmd.dev/api/mcp)).
- **Discovered Tools**: Automatically discovers `render`, `lint`, and `read_docs` from the server via JSON-RPC.
- **Key Features**: Live HTML email preview iframe tab, multi-turn conversation memory, intermediate tool call cards, and LangSmith tracing.

```bash
# How I run the Streamlit MCP Client locally
cd ChatBot
streamlit run app.py
```

---

## Building Custom MCP Tool Servers with FastMCP

I also practiced building standalone MCP servers using **FastMCP** — a Python library that lets you turn regular Python functions into MCP tools using type hints and decorators:

```python
from fastmcp import FastMCP
import sqlite3

# Create an MCP Server
mcp = FastMCP("Expense Tracker Server")

@mcp.tool()
def add_expense(amount: float, category: str, description: str) -> str:
    '''Record an expense item into a local SQLite database.'''
    conn = sqlite3.connect("expenses.db")
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO expenses (amount, category, description) VALUES (?, ?, ?)",
        (amount, category, description)
    )
    conn.commit()
    conn.close()
    return f"Recorded ${amount:.2f} under '{category}'."

if __name__ == "__main__":
    mcp.run(transport="stdio")
```

### Stdio vs SSE Transports
- **Stdio Transport**: The host application launches the MCP server as a local background process and communicates over standard input/output (`stdin`/`stdout`). It's super fast, requires no open web ports, and is completely secure for local desktop tools.
- **SSE (Server-Sent Events) Transport**: Used when the MCP server runs remotely on the web (like the `emailmd` service), streaming events back over HTTP.

---

## What I Learned

1. **Standardization Saves Time**: Writing an MCP server once means any compatible AI client (Claude, Cursor, custom Streamlit apps) can instantly use your tools without rewriting code.
2. **JSON-RPC Handshakes**: Understanding how initialization requests (`initialize`, `notifications/initialized`) discover tools dynamically.
3. **Safety First**: Host applications prompt users before running tool actions, ensuring AI models can't run destructive commands without approval.

Check out the full codebase and client applications in my GitHub repository: [`shlokbam/MCP--Model-Context-Protocol-`](https://github.com/shlokbam/MCP--Model-Context-Protocol-).
