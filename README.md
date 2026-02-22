# Agent Builder

A conversational, chat-based wizard that generates **complete, production-ready AI agent projects** — tailored to your industry, use case, and requirements. No boilerplate. No guesswork. Just answer a few questions and download a fully configured Python agent with tools, guardrails, memory, RAG, routing, tests, and Docker deployment — ready to run.

---

## What Does This App Do?

Agent Builder walks you through a guided chat flow to create a custom AI agent. By the end, you get a **downloadable project folder** containing everything needed to deploy your own AI agent:

| Generated File | Purpose |
|---|---|
| `agent.py` | Complete Python agent with OpenAI tool-calling, Redis-backed conversation memory, and an HTTP server |
| `config.yaml` | Full agent configuration — persona, memory, guardrails, routing, deployment settings |
| `tools/__init__.py` | Tool registry with `@register_tool` decorator pattern and tool implementations |
| `Dockerfile` | Production-ready Python 3.11 multi-stage build with health check |
| `docker-compose.yml` | Agent + Redis + Qdrant (vector DB) services, ready to `docker compose up` |
| `tests/test_agent.py` | pytest suite — happy path, edge cases, adversarial/jailbreak prompts, guardrail tests |
| `requirements.txt` | Python dependencies (openai, redis, qdrant-client, pyyaml, pytest, etc.) |
| `.env.example` | Environment variable template for API keys and config |
| `knowledge/.gitkeep` | Placeholder directory for your RAG documents |
| `README.md` | Setup guide with Docker/manual instructions and architecture diagram |

### The 6-Step Flow

1. **Welcome** — The bot introduces itself and explains the process
2. **Industry** — Pick from 8 industries (Healthcare, Finance, E-Commerce, Legal, Education, Real Estate, SaaS, HR)
3. **Use Case** — Choose a suggested use case or describe your own
4. **Name** — Name your agent (e.g. "Aria", "DocBot", "Max")
5. **Build** — Watch the 8-module pipeline assemble your agent in real time with streaming logs
6. **Download & Deploy** — Get your project files, preview the agent in-browser, and follow deployment instructions

### The 8-Module Build Pipeline

Each module is configured by AI (or demo data) specifically for your industry + use case:

| Step | What It Generates |
|---|---|
| **Persona** | System prompt (500-800 words), personality traits, communication style, behavioral rules, sample responses |
| **Knowledge** | RAG pipeline config — embedding model, vector DB, chunking strategy, 6+ data sources, indexing pipeline |
| **Tools** | 5-8 function/tool definitions with OpenAI-compatible JSON schemas and Python implementation stubs |
| **Guardrails** | 10+ safety rules, PII detection/redaction, escalation triggers, compliance checks (HIPAA, GDPR, etc.), rate limiting |
| **Memory** | Sliding window + long-term memory config, user preference tracking, session management, Redis setup |
| **Routing** | Intent categories with example utterances, decision trees, human handoff conditions, multi-step flows |
| **Testing** | Happy path scenarios, edge cases, adversarial prompts (jailbreak/injection), compliance tests, pytest suite |
| **Deployment** | All project files generated and bundled (see table above) |

---

## Architecture

```
agent-builder/
├── app/
│   ├── page.tsx                    # Main chat wizard UI (6-step flow)
│   ├── layout.tsx                  # Root layout — fonts, dark theme, metadata
│   ├── globals.css                 # Tailwind v4 theme tokens, custom scrollbars, glow effects
│   ├── api/
│   │   ├── generate-agent/route.ts # POST — kicks off async agent build, returns agentId
│   │   ├── stream-progress/route.ts# GET (SSE) — real-time build progress streaming
│   │   ├── download/route.ts       # GET — returns generated project files as JSON
│   │   └── templates/route.ts      # GET — returns industry templates & use case examples
│   └── preview/[agentId]/page.tsx  # Agent preview page — chat demo + file explorer
│
├── components/
│   ├── IndustrySelector.tsx        # 2×4 industry card grid with accent-colored hover glow
│   ├── UseCaseExamples.tsx         # Clickable use case cards + custom freeform input
│   ├── ChatMessage.tsx             # Chat bubble (bot/user) with embedded component support
│   ├── TypingIndicator.tsx         # Animated three-dot typing indicator
│   ├── BuildProgress.tsx           # Horizontal 8-step progress stepper (header bar)
│   ├── BuildLogs.tsx               # Terminal-style log viewer with macOS window chrome
│   ├── HostingGuide.tsx            # Post-build deployment guide (Docker/Vercel/Railway)
│   └── AgentPreview.tsx            # Interactive chat widget to test the generated agent
│
├── lib/
│   ├── agent-generator.ts          # Core build engine — orchestrates 8 steps, AI calls, file generation
│   ├── supabase.ts                 # Data layer — in-memory store (Supabase schema documented for production)
│   ├── types.ts                    # TypeScript types for the full domain model
│   ├── prompts/                    # AI prompt templates for each build step
│   │   ├── persona.ts              #   → Agent personality & system prompt generation
│   │   ├── knowledge.ts            #   → RAG pipeline & data source configuration
│   │   ├── tools.ts                #   → Tool/function definitions with schemas
│   │   ├── guardrails.ts           #   → Safety rules, PII detection, compliance
│   │   ├── memory.ts               #   → Conversation memory & session management
│   │   ├── routing.ts              #   → Intent classification & decision trees
│   │   ├── testing.ts              #   → Test scenarios & adversarial prompts
│   │   └── index.ts                #   → Re-exports all prompt modules
│   └── templates/                  # Industry-specific default configs
│       ├── healthcare.json         #   → Clinics & medical practices
│       ├── finance.json            #   → Banks & fintech
│       ├── ecommerce.json          #   → Online stores & marketplaces
│       ├── legal.json              #   → Law firms & compliance
│       ├── education.json          #   → Schools & e-learning
│       ├── realestate.json         #   → Agencies & property management
│       ├── saas.json               #   → Software & developer tools
│       ├── hr.json                 #   → Talent & hiring
│       └── index.ts                #   → Template loader (getTemplate, getAllTemplates)
│
├── Dockerfile                      # Multi-stage Node.js 20 Alpine build for the Builder app
├── docker-compose.yml              # Builder + Redis + Qdrant services
├── package.json                    # Next.js 16, React 19, Framer Motion, Tailwind v4
└── .env.example                    # Environment variable template
```

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4, Framer Motion |
| Language | TypeScript (strict) |
| AI Providers | OpenAI (`gpt-4o`) or Anthropic (`claude-sonnet-4-20250514`) — optional, falls back to demo mode |
| Real-time | Server-Sent Events (SSE) for build progress streaming |
| Data | In-memory store (Supabase schema documented for production) |
| Fonts | Inter (UI), JetBrains Mono (code/logs), Playfair Display (serif accents) |

### Data Flow

```
User clicks "Build →"
       │
       ▼
POST /api/generate-agent ──► startBuild() ──► Returns agentId immediately
       │                          │
       ▼                          ▼  (async, in background)
GET /api/stream-progress    8-step pipeline runs sequentially:
  (SSE connection)            persona → knowledge → tools → guardrails
       │                      → memory → routing → testing → deployment
       │                          │
       ▼                          │  Each step:
  Real-time log                   │   1. Emits progress logs via event bus
  entries stream                  │   2. Builds domain-specific prompt
  to the browser                  │   3. Calls AI API (or uses demo data)
       │                          │   4. Parses JSON response
       ▼                          │   5. Stores artifacts
  BuildProgress stepper           │
  + BuildLogs terminal            ▼
  update live              deployment step generates 10 project files
       │                          │
       ▼                          ▼
  Build complete ◄────────── done event sent
       │
       ▼
  HostingGuide shown
  ├── Download button → GET /api/download → JSON with all files
  └── Test button → AgentPreview chat widget (in-browser demo)
```

---

## Getting Started

### Prerequisites

- **Node.js 18.18+** (tested with v22)
- **npm** (comes with Node.js)

### 1. Clone & Install

```bash
git clone https://github.com/Git-push-01/agent-builder.git
cd agent-builder
npm install
```

### 2. Configure Environment (Optional)

```bash
cp .env.example .env
```

Edit `.env` to add your API keys:

```env
# Add ONE of these for AI-powered builds (leave blank for demo/mock mode)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Optional — Supabase for persistent storage (uses in-memory store if not set)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

> **No API keys?** No problem. The app runs in **demo mode** — it generates realistic mock agent configurations using pre-built templates. Perfect for trying it out.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start building your agent.

### Run with Docker

```bash
docker compose up --build
```

This starts:
- **Agent Builder** on port `3000`
- **Redis** on port `6379` (optional, for caching)
- **Qdrant** on port `6333` (optional, for vector search in generated agents)

---

## What to Expect After Using the App

Once you complete the wizard, you'll have a **fully functional AI agent project** you can run immediately:

### Running Your Generated Agent

```bash
# 1. Unzip / save the downloaded files into a folder
mkdir my-agent && cd my-agent
# (paste or extract your downloaded files here)

# 2. Set up environment
cp .env.example .env
# Edit .env — add your OPENAI_API_KEY

# 3. Option A: Run with Docker (recommended)
docker compose up --build
# Your agent is now running at http://localhost:8000

# 3. Option B: Run manually
pip install -r requirements.txt
python agent.py
```

### What Your Agent Can Do

Your generated agent comes pre-configured with:

- **Custom personality** — Tailored system prompt, tone, and behavioral rules for your industry
- **Tool calling** — OpenAI function-calling with 5-8 tools specific to your use case (e.g., appointment scheduling for healthcare, order lookup for e-commerce)
- **Conversation memory** — Redis-backed sliding window + long-term memory with user preference tracking
- **Safety guardrails** — PII detection/redaction, content filters, escalation triggers, industry-specific compliance (HIPAA, GDPR, SOC2, etc.)
- **Intent routing** — Classifies user messages and routes to appropriate handlers with fallback chains
- **RAG-ready** — Configured for Qdrant vector DB — just drop documents into the `knowledge/` folder
- **Full test suite** — pytest tests covering happy paths, edge cases, and adversarial prompts
- **Production Docker setup** — Multi-service compose with Redis and Qdrant, health checks, non-root user

### Example: What You'd Get for a Healthcare Agent

If you select **Healthcare** → **Patient Intake & Triage** → name it **"MedAssist"**, you'd get:

- A system prompt that's empathetic, HIPAA-compliant, and medically cautious
- Tools for appointment scheduling, symptom assessment, EHR lookup, insurance verification
- Guardrails that prevent medical diagnoses, detect PHI, and escalate emergencies
- Memory that tracks patient preferences and conversation history
- Routing that handles appointment requests, symptom questions, billing inquiries, and emergency detection
- Tests that verify HIPAA compliance, emergency escalation, and appropriate medical disclaimers

---

## Supported Industries

| Industry | Icon | Example Use Cases |
|---|---|---|
| Healthcare | 🏥 | Patient intake & triage, appointment scheduling, symptom assessment |
| Finance & Banking | 💰 | Account inquiries, fraud detection, loan applications |
| E-Commerce | 🛒 | Order tracking, product recommendations, returns & refunds |
| Legal | ⚖️ | Contract review, compliance Q&A, case intake |
| Education | 🎓 | Student advising, course recommendations, tutoring |
| Real Estate | 🏠 | Property search, virtual tours, mortgage calculators |
| SaaS / Tech | 💻 | Technical support, onboarding, API documentation |
| HR & Recruiting | 👥 | Candidate screening, interview scheduling, onboarding |

---

## API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/generate-agent` | POST | Start agent build — body: `{ industry, useCase, agentName }` |
| `/api/stream-progress?agentId=<id>` | GET | SSE stream of real-time build progress |
| `/api/download?agentId=<id>` | GET | Download generated agent files as JSON |
| `/api/templates?industry=<id>` | GET | Get industry template, use cases, and defaults |
| `/api/templates` | GET | List all available industries |

---

## License

MIT
