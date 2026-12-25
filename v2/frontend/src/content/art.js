// The drawings used in the articles, as data: ![alt](name) in an article shows ART[name]
// (components/ArticleArt.jsx). `cover` is a project card with one big number; `flow` is steps in order.
export const ART = {
  'mockvue-hero': {
    kind: 'cover', kicker: 'Full-stack AI assessment platform', title: 'MockVue',
    text: 'React 19 + FastAPI + TiDB Cloud + Groq Whisper and Llama 3.3 70B, with real-time gaze and eye-contact tracking by face-api.js.',
    tags: ['React 19', 'FastAPI', 'TiDB Cloud', 'Whisper AI', 'Llama 3.3 70B', 'face-api.js', 'Vercel'],
    stat: ['270+', 'Curated interview questions', '13 top companies and 5 core tech roles']
  },
  'mockvue-architecture': {
    kind: 'flow', title: 'MockVue end to end', note: 'Browser to cloud',
    steps: [
      ['Frontend recording', 'Camera + mic + face-api.js', 'Tracks gaze ratio and WPM live'],
      ['Whisper transcription', 'Groq Whisper API', 'Generates exact text and pauses'],
      ['Llama 70B grading', 'Rubric-based scorecard', 'Evaluates answer quality (40% max)'],
      ['TiDB Cloud database', 'Serverless MySQL', 'Stores session score (100 pts max)']
    ]
  },
  'devops-hero': {
    kind: 'cover', kicker: 'DevOps postmortem', title: 'CI/CD',
    text: 'A full pipeline from scratch: a Flask app built, containerised and deployed to AWS EC2 on every push to GitHub.',
    tags: ['Docker', 'Jenkins', 'Terraform', 'AWS EC2', 'Flask', 'MySQL', 'GitHub', 'Webhook'],
    stat: ['8', 'Real errors, 8 real fixes', '1 working pipeline']
  },
  'devops-lab-hero': {
    kind: 'cover', kicker: 'Infrastructure as code', title: 'DevOps lab',
    text: 'From clicking around the AWS console to infrastructure written as code, with secrets kept out of it.',
    tags: ['Terraform', 'Ansible', 'AWS', 'S3 remote state', 'HashiCorp Vault'],
    stat: ['7', 'Days of building', 'Terraform, Ansible and Vault, one step a day']
  },
  'datalens-hero': {
    kind: 'cover', kicker: 'AI data science project', title: 'DataLens',
    text: 'CSV uploads, Groq (Llama 3.3 70B) insights, automatic Matplotlib charts, saved chat history and PDF export with ReportLab.',
    tags: ['Python', 'Flask', 'Groq Llama 3.3', 'Pandas', 'Matplotlib', 'ReportLab', 'SQLite'],
    stat: ['2,823', 'CSV rows analysed', 'About 800 tokens per question']
  },
  'datalens-flow': {
    kind: 'flow', title: 'How DataLens answers', note: 'CSV to PDF',
    steps: [
      ['CSV upload', 'User uploads a CSV', 'Stored locally and validated'],
      ['Pandas summary', 'Shrunk to compact text', 'Extracts stats, columns and samples'],
      ['Groq Llama 70B', 'Writes the insight', '3 separate API calls'],
      ['Chart and PDF', 'Matplotlib + ReportLab', 'Draws charts and exports the PDF']
    ]
  },
  'eagle-lms-hero': {
    kind: 'cover', kicker: 'Industry-sponsored LMS', title: 'Eagle LMS',
    text: 'Training software for Eagle Industrial Services: a web portal and a mobile app, timed assessments and per-trainee watermarks. Built by five VIT Pune students over 7 meetings with the company.',
    tags: ['React + Vite', 'Expo React Native', 'FastAPI', 'ReportLab', 'Pillow', 'JWT auth'],
    stat: ['2,500+', 'People in the workforce', 'Security guards and housekeeping staff it was built for']
  },
  'dailydiff-hero': {
    kind: 'cover', kicker: 'Autonomous editorial engine', title: 'DailyDiff',
    text: '“We scan the noise, five things survive.” The first version: a line of LangGraph agents that turns tech noise into short developer briefs.',
    tags: ['LangGraph', 'Python 3.12', 'FastAPI', 'Mistral AI', 'Gemini Flash', 'Brevo API', 'Vite + React'],
    stat: ['7', 'Agents in a line', 'Scout, Skeptic, Research, Verifier, Analyst, Editor, Publisher']
  },
  'multiagent-hero': {
    kind: 'cover', kicker: 'Multi-agent AI system', title: 'ResearchOS',
    text: 'An asynchronous research pipeline: it cleans web pages, drafts a report, has a second agent review it, and streams every step live.',
    tags: ['LangChain', 'Python 3.13', 'Mistral AI', 'Tavily Search', 'Pinecone', 'ChromaDB', 'FastAPI SSE'],
    stat: ['4', 'Agents', 'Search, read, write and review']
  },
  'inventory-hero': {
    kind: 'cover', kicker: 'Enterprise systems', title: 'Inventory',
    text: 'Real-time stock control: oldest batches go first, rows are locked while a sale is written, and the PDF invoice arrives on Telegram.',
    tags: ['FastAPI', 'SQLAlchemy', 'PostgreSQL', 'ReportLab PDF', 'Telegram API', 'React', 'TailwindCSS'],
    stat: ['FIFO', 'First in, first out', 'Exact money with NUMERIC(10,2)']
  },
  'agentic-hero': {
    kind: 'cover', kicker: 'State graphs and agentic AI', title: 'LangGraph lab',
    text: 'Sequential runs, parallel fan-out and fan-in, conditional routing, TypedDict state reducers and visual flowcharts.',
    tags: ['LangGraph', 'Python 3.12', 'State graphs', 'TypedDict', 'Conditional routing', 'Mistral AI'],
    stat: ['3', 'Workflow patterns', 'Sequential, parallel and conditional']
  },
  'mcp-hero': {
    kind: 'cover', kicker: 'Model Context Protocol', title: 'MCP lab',
    text: 'A Streamlit MCP client, stdio and SSE transports, the FastMCP Python SDK, the emailmd API and tools found at run time.',
    tags: ['MCP', 'FastMCP', 'JSON-RPC 2.0', 'Streamlit', 'LangGraph', 'Stdio transport'],
    stat: ['1', 'Protocol for every AI app', 'Tools, resources and prompts']
  },
  'langsmith-hero': {
    kind: 'cover', kicker: 'LLM observability', title: 'LangSmith lab',
    text: 'Automatic traces, nested spans, custom tags, token costs, and a RAG pipeline tuned over 4 iterations.',
    tags: ['LangSmith', 'Auto-tracing', 'Span trees', 'FAISS', 'Mistral AI', 'RAG'],
    stat: ['5', 'Experiments', 'From simple traces to PDF RAG v4']
  },
  'genai-hero': {
    kind: 'cover', kicker: 'Generative AI pipelines', title: 'RAG + LCEL',
    text: 'PDF, text and web loaders, recursive text splitting, ChromaDB vector search, LCEL runnables and Streamlit apps.',
    tags: ['LangChain', 'LCEL', 'ChromaDB', 'Groq', 'Streamlit', 'Mistral AI'],
    stat: ['3', 'Kinds of source', 'PDFs, text files and web pages']
  }
}
