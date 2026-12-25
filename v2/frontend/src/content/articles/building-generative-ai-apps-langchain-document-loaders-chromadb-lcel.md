![Generative AI LCEL Hero](genai-hero)

# Overview of My Practice Repository

Generative AI is moving fast, and the best way to understand how document loaders, vector stores, and custom agents work is to build them yourself.

I created a structured codebase: **`Generative_AI`** to practice and implement core concepts step by step. My repository covers everything from multi-format document ingestion and text splitting to **ChromaDB** vector storage and **LangChain Expression Language (LCEL)** runnables.

Here is a tour of what I built across the three main modules.

---

## Repository Structure & Module Breakdown

```text
Generative_AI/
├── RAG_Project/             # Document loaders, splitters & ChromaDB RAG
├── Video_1/                 # Groq, HuggingFace embeddings & Streamlit chatbot UI
└── Agents/                  # LCEL runnables, custom @tool scripts & ReAct agents
```

---

## Part 1 — Document Ingestion & Text Splitting Experiments (`RAG_Project/`)

Building a good Retrieval-Augmented Generation (RAG) system starts with getting your data in cleanly:

### Document Loaders (`RAG_Project/document_loaders/`)
I practiced loading data from multiple format sources:
- `pdf.py`: Using `PyPDFLoader` to read research papers (`GRU.pdf`).
- `test.py`: Using `TextLoader` for plain text notes (`notes.txt`).
- `page.py`: Using `WebBaseLoader` to scrape and parse web URLs directly.

### Text Splitting Experiments (`RAG_Project/Test_splitter/`)
I wrote scripts to compare different text chunking strategies:
- `char_split.py`: Testing `CharacterTextSplitter`.
- `token_split.py`: Testing `TokenTextSplitter`.
- `semantic_split.py`: Testing `RecursiveCharacterTextSplitter`.

**Key Observation**: `RecursiveCharacterTextSplitter` worked best because it respects paragraph and sentence boundaries, preventing cut-off text compared to basic character splitting.

---

## Part 2 — Vector Database Storage with ChromaDB (`Vector_Store/`)

Once text is split into chunks, it needs to be embedded and stored in a vector database:

- **`Database.py` & `Vector_Store/db.py`**: Ingests document chunks, generates embeddings using `MistralEmbeddings`, and persists records into a local **ChromaDB** vector store.
- **Retrieval Testing (`Retrievers/`)**:
  - `Arixv.py`: Searching academic research papers via `ArxivRetriever`.
  - `Mmr.py`: Comparing standard Similarity Search vs. **Maximal Marginal Relevance (MMR)** to reduce duplicate search results.
  - `Multiquery.py`: Testing `MultiQueryRetriever` to generate multiple query variations for better search coverage.

---

## Part 3 — LCEL Runnables, Tools & Agents (`Agents/`)

LangChain Expression Language (LCEL) uses the pipe operator (`|`) to make chain composition clean and readable:

### Runnables (`Agents/Runnables/`)
- `Sequence_runnables.py`: Basic sequential chain (`prompt | llm | parser`).
- `parallel_runnables.py`: `RunnableParallel` for running multi-branch tasks concurrently.
- `passthrough_runnables.py`: `RunnablePassthrough` for passing raw inputs downstream without modifications.

### Tools & ReAct Agents (`Agents/Tools/`)
- `custom_tool.py`: Creating custom tools using the `@tool` decorator.
- `news_summarizer.py`: Combining `TavilySearchResults` with an LCEL summarization chain.
- `Agent.py`: Building a full LangGraph ReAct agent equipped with weather and news tools.
- `streamlit_app.py`: An interactive Streamlit web dashboard showing live agent reasoning steps.

```python
# Sample LCEL Pipe Syntax I Practiced
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_template("Explain {topic} in simple terms.")
chain = prompt | llm | StrOutputParser()

# Running the chain
# response = chain.invoke({"topic": "Vector Embeddings"})
```

---

## Summary

Building this repository gave me a clear, practical understanding of how Generative AI apps work behind the scenes. All scripts, RAG ingestion pipelines, and Streamlit UIs are available in my GitHub repository: [`shlokbam/Generative_AI`](https://github.com/shlokbam/Generative_AI).
