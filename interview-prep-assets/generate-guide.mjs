import fs from "node:fs";
import path from "node:path";
import { marked } from "/Users/harsha/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/marked/lib/marked.esm.js";

const out = globalThis.nodeRepl?.cwd ?? ".";
const researchDate = "June 13, 2026";

const sources = [
  ["RAG paper (Lewis et al., NeurIPS 2020)", "https://arxiv.org/abs/2005.11401"],
  ["LangChain overview", "https://docs.langchain.com/oss/python/langchain/overview"],
  ["LangGraph overview", "https://docs.langchain.com/oss/python/langgraph/overview"],
  ["LlamaIndex framework docs", "https://developers.llamaindex.ai/python/framework/"],
  ["MCP specification 2025-06-18", "https://modelcontextprotocol.io/specification/2025-06-18"],
  ["MCP transports", "https://modelcontextprotocol.io/specification/2025-06-18/basic/transports"],
  ["MCP authorization", "https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization"],
  ["MCP tools", "https://modelcontextprotocol.io/specification/2025-06-18/server/tools"],
  ["MCP resources", "https://modelcontextprotocol.io/specification/2025-06-18/server/resources"],
  ["MCP prompts", "https://modelcontextprotocol.io/specification/2025-06-18/server/prompts"],
  ["CrewAI documentation", "https://docs.crewai.com/en/introduction"],
  ["OAuth 2.0 Protected Resource Metadata (RFC 9728)", "https://www.rfc-editor.org/rfc/rfc9728"],
  ["OAuth 2.0 Authorization Server Metadata (RFC 8414)", "https://www.rfc-editor.org/rfc/rfc8414"],
];

const topics = [
  {
    name: "RAG Foundations",
    why: "RAG combines model generation with retrieved, external evidence so knowledge can be fresher, attributable, and governed outside model weights.",
    concepts: ["parametric vs non-parametric memory", "retrieval-generation boundary", "grounding", "provenance", "closed-book vs open-book QA", "RAG-Sequence vs RAG-Token", "context windows", "citations", "abstention", "knowledge freshness"],
    decisions: "Choose RAG when answers depend on changing, private, or citable knowledge. Fine-tuning is usually better for behavior/style; long context reduces pipeline complexity but does not remove relevance, permissions, freshness, or cost problems.",
    failures: "Retrieval miss, irrelevant context, context conflict, unsupported synthesis, stale evidence, and permission leakage are separate failures and must be measured separately.",
  },
  {
    name: "RAG Types and Architectures",
    why: "Architecture determines which queries can be answered, where latency is spent, and how failures are corrected.",
    concepts: ["naive RAG", "advanced RAG", "modular RAG", "hybrid RAG", "multimodal RAG", "graph RAG", "corrective RAG", "adaptive RAG", "self-RAG", "recursive RAG", "hierarchical RAG", "federated RAG", "streaming RAG", "real-time RAG", "agentic RAG"],
    decisions: "Escalate complexity only for measured failure modes: reranking for poor precision, query decomposition for compositional questions, graphs for relationship-heavy reasoning, and agents for genuinely dynamic routing or tool use.",
    failures: "Over-orchestration increases latency, cost, nondeterminism, and debugging difficulty without necessarily improving answer quality.",
  },
  {
    name: "RAG Ingestion and Indexing",
    why: "Most production RAG quality is determined before the user asks a question.",
    concepts: ["connectors", "parsing", "OCR", "layout preservation", "semantic chunking", "fixed-size chunking", "overlap", "parent-child retrieval", "metadata", "embeddings", "vector indexes", "incremental indexing", "deletion", "deduplication", "versioning"],
    decisions: "Chunk around answerable units while retaining parent context. Preserve source identity, ACLs, timestamps, and lineage as first-class metadata.",
    failures: "Silent parser loss, duplicated chunks, embedding drift, orphaned deletions, stale ACLs, and cross-tenant indexing errors are common production incidents.",
  },
  {
    name: "Retrieval, Reranking, and Context",
    why: "Retrieval decides what evidence the generator is allowed to see.",
    concepts: ["BM25", "dense retrieval", "hybrid search", "metadata filtering", "query rewriting", "query expansion", "multi-query retrieval", "decomposition", "routing", "cross-encoder reranking", "MMR", "context compression", "top-k", "score calibration", "recall vs precision"],
    decisions: "Use filters for hard constraints, retrieval for candidate generation, reranking for precision, and context construction for diversity, ordering, and token budgeting.",
    failures: "A high similarity score is not proof of relevance. Score distributions differ by query and index, and retrieval metrics can improve while answer quality declines.",
  },
  {
    name: "RAG Evaluation, Security, and Operations",
    why: "A demo becomes a product only when quality, safety, cost, and freshness are observable and enforceable.",
    concepts: ["retrieval recall", "MRR", "nDCG", "faithfulness", "groundedness", "answer relevance", "citation correctness", "golden datasets", "LLM judges", "prompt injection", "retrieval poisoning", "tenant isolation", "freshness SLO", "tracing", "caching", "incident response"],
    decisions: "Evaluate the retriever and generator independently and end-to-end. Use human-calibrated judges, adversarial tests, production traces, and business outcomes.",
    failures: "A single aggregate score hides regressions. Treat retrieved text as untrusted data and enforce authorization before retrieval, not after generation.",
  },
  {
    name: "LangChain",
    why: "LangChain provides a configurable agent harness and standardized interfaces for models, messages, tools, middleware, retrieval, and streaming.",
    concepts: ["create_agent", "models", "messages", "tools", "middleware", "structured output", "short-term memory", "streaming", "retrieval", "guardrails", "human-in-the-loop", "LangSmith"],
    decisions: "Use LangChain for integrations and a configurable high-level harness. Drop lower when orchestration semantics, durability, or state transitions must be explicit.",
    failures: "Framework convenience can hide provider behavior, token growth, retries, and tool side effects. Keep domain logic outside framework-specific wrappers.",
  },
  {
    name: "LangGraph",
    why: "LangGraph is a low-level orchestration runtime for long-running, stateful workflows and agents.",
    concepts: ["StateGraph", "nodes", "edges", "reducers", "conditional routing", "persistence", "checkpointers", "stores", "interrupts", "durable execution", "streaming", "subgraphs", "time travel", "fault tolerance"],
    decisions: "Use explicit graphs when workflow state, resumability, human approval, or deterministic control flow matters. Design nodes to be idempotent around side effects.",
    failures: "Checkpointing state does not automatically make external side effects exactly-once. Resume can repeat a call unless idempotency keys or transaction boundaries are designed.",
  },
  {
    name: "LlamaIndex",
    why: "LlamaIndex focuses on context augmentation, data ingestion, indexing, retrieval, query engines, and agentic data workflows.",
    concepts: ["Documents", "Nodes", "readers", "ingestion pipeline", "transformations", "VectorStoreIndex", "retrievers", "query engines", "response synthesizers", "routers", "node postprocessors", "property graphs", "evaluation", "observability"],
    decisions: "Use LlamaIndex when data-centric ingestion and retrieval abstractions dominate the application. Validate storage semantics and keep retrieval evaluation portable.",
    failures: "Default parsing and retrieval settings rarely match complex enterprise documents; test tables, scans, metadata, permissions, and incremental updates explicitly.",
  },
  {
    name: "MCP Architecture and Lifecycle",
    why: "MCP standardizes how an AI host connects to servers that expose context and actions through JSON-RPC.",
    concepts: ["host", "client", "server", "JSON-RPC", "initialization", "capability negotiation", "lifecycle", "tools", "resources", "prompts", "roots", "sampling", "elicitation", "notifications", "sessions"],
    decisions: "A host owns user experience and policy, a client maintains a server connection, and a server exposes capabilities. Do not call MCP itself an agent or an authorization system.",
    failures: "Assuming every peer supports every feature, skipping negotiated capabilities, or confusing application errors with transport/JSON-RPC errors breaks interoperability.",
  },
  {
    name: "MCP Tools, Resources, and Prompts",
    why: "These MCP primitives have distinct control and trust semantics.",
    concepts: ["tool discovery", "tool invocation", "input schemas", "structured content", "resource URI", "resource templates", "subscriptions", "prompt discovery", "prompt arguments", "user control", "annotations", "validation", "approval"],
    decisions: "Tools are model-controlled actions, resources are application-controlled context, and prompts are user-controlled templates. Hosts should display, authorize, and audit them accordingly.",
    failures: "Trusting server descriptions, skipping schema validation, or letting retrieved content silently trigger tools creates injection and confused-deputy risk.",
  },
  {
    name: "MCP Transports and Connections",
    why: "Transport choice shapes process isolation, deployment, authentication, streaming, and failure recovery.",
    concepts: ["stdio", "Streamable HTTP", "JSON-RPC", "SSE", "POST", "GET", "custom transports", "session IDs", "resumability", "Last-Event-ID", "Origin validation", "protocol version", "backwards compatibility"],
    decisions: "Use stdio for locally launched subprocess servers and Streamable HTTP for remote/multi-client servers. HTTP+SSE is the older, replaced transport from the 2024-11-05 version.",
    failures: "Writing logs to stdout corrupts stdio; binding local HTTP to all interfaces or skipping Origin validation enables serious exposure; reconnect is not cancellation.",
  },
  {
    name: "MCP Authentication and Authorization",
    why: "Remote MCP servers often act on protected resources and require explicit user delegation and least privilege.",
    concepts: ["authentication", "authorization", "resource server", "authorization server", "OAuth 2.1", "protected resource metadata", "authorization server metadata", "PKCE", "access tokens", "audience binding", "scopes", "consent", "token theft", "confused deputy", "secret storage"],
    decisions: "For HTTP transports, follow the MCP authorization specification when supported; authorization is optional. STDIO should obtain credentials from the environment rather than applying the HTTP authorization flow.",
    failures: "Token passthrough, broad scopes, missing audience validation, insecure redirect handling, and logging credentials turn an integration into a privilege-escalation path.",
  },
  {
    name: "AI Agents",
    why: "Agents let a model choose actions and iteratively use tools, but add nondeterminism and operational risk.",
    concepts: ["model", "harness", "tools", "state", "memory", "planning", "ReAct", "reflection", "structured output", "guardrails", "human approval", "budgets", "termination", "evaluation", "sandboxing"],
    decisions: "Prefer deterministic workflows when the path is known. Use agentic decisions only where uncertainty or dynamic environments create measurable value.",
    failures: "Infinite loops, tool misuse, context poisoning, side-effect duplication, goal drift, and runaway costs require explicit limits and approvals.",
  },
  {
    name: "CrewAI",
    why: "CrewAI provides abstractions for collaborative agents and event-driven flows.",
    concepts: ["agents", "tasks", "crews", "processes", "flows", "tools", "memory", "knowledge", "guardrails", "planning", "delegation", "observability", "testing"],
    decisions: "Use a crew when role specialization genuinely improves results; use flows when explicit stateful control and event-driven orchestration matter.",
    failures: "Role-play labels alone do not create specialization. Shared context, evaluation, routing, and conflict resolution must be engineered.",
  },
  {
    name: "Multi-Agent Systems and Architectures",
    why: "Multi-agent designs distribute reasoning and tools but amplify coordination overhead.",
    concepts: ["supervisor", "hierarchical", "peer-to-peer", "pipeline", "router", "debate", "swarm", "blackboard", "event-driven", "shared state", "message contracts", "delegation", "consensus", "deadlock", "cascading failure"],
    decisions: "Choose topology from communication needs and failure containment. A single agent with tools is often simpler and better until specialization or isolation is demonstrated.",
    failures: "Duplicated work, cyclic delegation, inconsistent state, prompt propagation, deadlocks, and correlated model errors can erase expected quality gains.",
  },
  {
    name: "Agentic RAG",
    why: "Agentic RAG lets a policy dynamically decide whether, where, and how to retrieve and validate evidence.",
    concepts: ["retrieval routing", "query planning", "tool selection", "iterative retrieval", "corrective retrieval", "source grading", "web search fallback", "SQL", "knowledge graphs", "citation validation", "termination", "budgets", "human escalation"],
    decisions: "Use agentic RAG for heterogeneous sources or multi-step questions; constrain it with typed tools, retrieval budgets, state machines, and evidence checks.",
    failures: "An agent can repeatedly retrieve low-value evidence, overfit to poisoned context, invoke expensive sources, or produce plausible but unsupported synthesis.",
  },
];

const scenarios = [
  ["Enterprise knowledge assistant", "private documents, ACL-aware retrieval, citations, deletion SLAs", "hybrid retrieval with pre-filtered ACLs and reranking", "permission leakage, stale policies, contradictory versions"],
  ["Customer support assistant", "fast responses, account-aware tools, safe escalation", "RAG plus approved transactional tools behind human confirmation", "incorrect refunds, PII leakage, stale troubleshooting steps"],
  ["Healthcare knowledge retrieval", "clinical provenance, privacy, abstention, auditability", "curated evidence store with strict access and clinician review", "unsafe advice, missing contraindications, sensitive-data exposure"],
  ["Financial research assistant", "fresh filings/news, time awareness, citations", "federated retrieval with timestamped evidence and calculation tools", "stale prices, unsupported claims, licensing violations"],
  ["Legal document analysis", "matter isolation, exact citations, long documents", "hierarchical retrieval with page/section lineage and privilege controls", "cross-matter leakage, missed clauses, bad quotation boundaries"],
  ["E-commerce recommendations", "catalog freshness, personalization, low latency", "hybrid retrieval plus ranking features and policy filters", "out-of-stock items, filter bubbles, unsafe products"],
  ["Developer coding assistant", "repository context, tool sandboxing, diffs, tests", "code-aware retrieval plus approval-gated execution tools", "secret exposure, destructive commands, stale symbols"],
  ["Cybersecurity investigation", "high-volume telemetry, temporal reasoning, approvals", "agentic retrieval over SIEM and runbooks with read-only defaults", "attacker-controlled logs, destructive remediation, alert loops"],
  ["Multi-tenant SaaS assistant", "strong isolation, per-tenant policy, cost controls", "tenant-partitioned stores and policy enforcement before retrieval", "cross-tenant leakage, noisy-neighbor latency, cache contamination"],
  ["Real-time market-data RAG", "seconds-level freshness, source timestamps, streaming", "stream ingestion plus freshness-aware routing and deterministic calculations", "out-of-order events, stale caches, market-close ambiguity"],
  ["Internal HR policy assistant", "regional policy versions, privacy, escalation", "metadata-routed retrieval by jurisdiction and employment type", "wrong-region policy, sensitive case disclosure, overconfident advice"],
  ["Multi-agent research system", "parallel research, synthesis, provenance, budgets", "supervisor with bounded specialist workers and evidence ledger", "duplicated research, citation laundering, runaway cost"],
];

const qKinds = [
  ["Definition", "Conceptual", "Beginner", c => `What is ${c}, and why does it matter?`],
  ["Internals", "Conceptual", "Intermediate", c => `Explain how ${c} works internally and identify its key boundaries.`],
  ["Trade-off", "System Design", "Advanced", c => `When would you choose ${c}, and when would you avoid it?`],
  ["Debugging", "Debugging", "Advanced", c => `A production system involving ${c} is returning inconsistent results. How do you diagnose it?`],
  ["Security", "Scenario", "Expert", c => `Threat-model ${c}. What controls and tests are required?`],
];

function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function esc(s) { return s.replaceAll("|", "\\|"); }

let md = `# RAG, MCP & Agentic AI Interview Handbook

**From foundations to architect-level production design**

**Research date:** ${researchDate}  
**MCP specification baseline:** 2025-06-18  
**Audience:** Beginner, intermediate, senior, staff, architect, and hands-on implementation candidates

> This handbook is deliberately framework-aware but not framework-dependent. APIs evolve; durable interview answers explain semantics, trade-offs, failure modes, and verification methods.

## How to Use This Guide

1. Read the foundations and comparison matrices.
2. Practice answering the deep-dive questions aloud in 60 seconds, then in five minutes.
3. Use the question bank for breadth and the scenarios for system-design practice.
4. For implementation interviews, explain authorization, idempotency, evaluation, observability, and rollback before discussing framework convenience.

## Interview Roadmap

| Level | Expected signal |
|---|---|
| Beginner | Defines concepts accurately and describes a basic pipeline. |
| Intermediate | Explains components, metrics, implementation choices, and common failures. |
| Senior | Separates failure domains, designs evaluations, and handles security/operations. |
| Staff | Defines platform boundaries, governance, migration, and cross-team contracts. |
| Architect | Reasons about risk, economics, organizational constraints, and long-term evolution. |

## Dependency Map

\`\`\`mermaid
flowchart LR
  Data[Data & permissions] --> Ingest[Parse, chunk, index]
  Ingest --> Retrieve[Retrieve & rerank]
  Retrieve --> RAG[Grounded generation]
  RAG --> Agent[Agentic decisions]
  MCP[MCP capabilities] --> Agent
  Frameworks[LangChain / LangGraph / LlamaIndex / CrewAI] --> Agent
  Eval[Evaluation & observability] --> Ingest
  Eval --> Retrieve
  Eval --> RAG
  Eval --> Agent
\`\`\`

## Essential Comparison Matrices

### RAG vs Alternatives

| Approach | Best fit | Main strength | Main limitation |
|---|---|---|---|
| RAG | Changing, private, citable facts | Fresh external evidence and provenance | Retrieval and grounding can fail |
| Fine-tuning | Behavior, style, stable task adaptation | Changes model behavior | Poor mechanism for timely factual updates |
| Long context | Small enough corpora or full-document analysis | Simple runtime pipeline | Cost, distraction, permissions, and freshness remain |
| Search only | Discovery and navigation | Transparent ranked results | User must synthesize |
| Knowledge graph | Relationship-heavy, governed domains | Explicit entities and relationships | Modeling and maintenance cost |

### Framework Selection

| Tool | Center of gravity | Choose when | Watch for |
|---|---|---|---|
| LangChain | Model/tool integrations and configurable agent harness | You want high-level composition and broad integrations | Hidden provider behavior and framework coupling |
| LangGraph | Stateful orchestration runtime | Durable execution, explicit control flow, interrupts | State/side-effect design complexity |
| LlamaIndex | Data ingestion, indexing, retrieval, query engines | Context augmentation is the core problem | Defaults need domain-specific evaluation |
| CrewAI | Crews and event-driven flows | Role-based collaboration or flow orchestration adds value | Coordination overhead and weak role specialization |
| MCP | Protocol for exposing context/actions | Interoperable host-server capability connections | MCP is not an agent, sandbox, or complete auth policy |

### MCP Primitive Model

| Primitive | Typical controller | Purpose | Critical host responsibility |
|---|---|---|---|
| Tools | Model | Invoke actions or computations | Consent, validation, authorization, audit |
| Resources | Application | Supply addressable context | Access control, provenance, safe rendering |
| Prompts | User | Select reusable interaction templates | Show source and arguments; preserve user control |

`;

const inventory = [];
let qnum = 0;

for (const t of topics) {
  md += `\n# ${t.name}\n\n## Concept Overview\n\n${t.why}\n\n**Core concepts:** ${t.concepts.join(", ")}.\n\n## Architecture and Internal Workflow\n\n`;
  if (t.name.startsWith("MCP")) {
    md += "MCP peers exchange UTF-8 JSON-RPC messages after initialization and capability negotiation. Standard transports in the 2025-06-18 specification are `stdio` and Streamable HTTP. Hosts apply policy; clients maintain connections; servers expose negotiated capabilities.\n\n";
  } else if (t.name.includes("RAG")) {
    md += "A production RAG request normally crosses authorization, query understanding, candidate retrieval, reranking, context assembly, generation, citation validation, and telemetry. Each stage needs its own contract and metrics.\n\n";
  } else {
    md += "Treat orchestration, domain logic, tool contracts, persistence, and observability as separate concerns. Framework abstractions accelerate integration but do not remove the need to define those contracts.\n\n";
  }
  md += `## Design Decisions and Trade-offs\n\n${t.decisions}\n\n## Failure Modes and Production Challenges\n\n${t.failures}\n\n`;
  md += `## Production Readiness Checklist\n\n- Define ownership, SLOs, budgets, and rollback behavior.\n- Enforce least privilege before any data or tool reaches the model.\n- Trace decisions, retrieval results, tool calls, latency, token usage, and errors.\n- Maintain offline golden sets plus adversarial and production-derived evaluations.\n- Make external side effects idempotent and approval-gated where impact is material.\n- Test degradation paths, timeouts, partial failures, and stale dependencies.\n\n`;
  md += `## Deep-Dive Interview Questions\n\n`;
  const deepConcepts = t.concepts.slice(0, 3);
  for (const c of deepConcepts) {
    qnum++;
    md += `### Q${qnum}. Explain ${c} in the context of ${t.name}.\n\n`;
    md += `**Difficulty:** Advanced  \n**Interview type:** Conceptual / System Design  \n**Expected answer length:** Deep Dive  \n**Concepts tested:** ${c}, boundaries, trade-offs, operations\n\n`;
    md += `#### Strong Answer\n\n${c} should be explained as a design capability with an explicit contract, not merely a feature label. A strong answer states what controls it, what data crosses the boundary, how success is measured, and what happens when it fails. In ${t.name}, its value must be tied to the user outcome described above.\n\n`;
    md += `#### Deep Dive\n\nDiscuss correctness and latency separately; identify trust boundaries; state whether behavior is deterministic; define persistence and retry semantics; explain observability and evaluation; and compare the simplest viable alternative. ${t.decisions}\n\n`;
    md += `#### Example\n\nA production design records input identity, policy decision, selected evidence or tool, model output, latency, and cost under one trace. It then evaluates ${c} independently and end-to-end.\n\n`;
    md += `#### Follow-Up Questions\n\n- What metric would reveal a regression first?\n- How does the design behave during a dependency timeout?\n- Which data must never enter a model context?\n- How would you migrate away from this component?\n\n`;
    md += `#### Common Weak Answers\n\nNaming an API without explaining semantics; assuming retries are safe; ignoring authorization; using an LLM judge without calibration; and claiming that one framework guarantees production reliability.\n\n`;
    md += `#### Senior-Level Discussion\n\nA senior answer quantifies trade-offs, separates failure domains, defines operational ownership, and proposes an incremental rollout with a rollback path.\n\n`;
    inventory.push([qnum, t.name, c, "Deep Dive", "Advanced"]);
  }
  md += `## Rapid Revision\n\n- **Why:** ${t.why}\n- **Choose carefully:** ${t.decisions}\n- **Watch for:** ${t.failures}\n\n`;
}

md += `# Real-World System-Design Scenarios\n\n`;
for (const [name, req, arch, risks] of scenarios) {
  qnum++;
  md += `## Q${qnum}. Design a ${name}\n\n`;
  md += `**Difficulty:** Expert  \n**Interview type:** System Design / Scenario  \n**Expected answer length:** Deep Dive\n\n`;
  md += `**Requirements and constraints:** ${req}.\n\n**Recommended architecture:** ${arch}.\n\n`;
  md += `### Strong Answer Structure\n\n1. Clarify users, decisions, harm, freshness, latency, scale, and compliance.\n2. Define identity and authorization before retrieval or tool use.\n3. Separate ingestion, retrieval, generation, and action-taking failure domains.\n4. Establish golden-set, adversarial, online, and business-outcome evaluation.\n5. Define observability, budgets, degradation, escalation, and rollback.\n\n`;
  md += `### Security Model\n\nTreat source content and tool output as untrusted. Enforce policy outside the model, minimize scopes, isolate tenants, redact sensitive telemetry, and require approval for high-impact actions.\n\n`;
  md += `### Failure Modes\n\n${risks}; also consider dependency timeouts, context injection, cache contamination, and unbounded retries.\n\n`;
  md += `### Follow-Ups\n\n- How do you prove access control is enforced?\n- What happens if the freshest source is unavailable?\n- Which metrics page the on-call engineer?\n- How do you cap cost without silently destroying quality?\n\n`;
  inventory.push([qnum, "Scenario", name, "System Design", "Expert"]);
}

md += `# Comprehensive Question Bank\n\n> These questions are intentionally concise for breadth practice. Use the chapter guidance to expand each answer in an interview.\n\n`;
for (const t of topics) {
  md += `## ${t.name} Question Bank\n\n`;
  for (const c of t.concepts) {
    for (const [kind, interviewType, difficulty, makeQ] of qKinds) {
      qnum++;
      const answer = kind === "Definition"
        ? `${c} is a capability or design concept within ${t.name}. Explain its contract, inputs, outputs, controller, and measurable purpose. ${t.why}`
        : kind === "Internals"
        ? `Trace data and control flow through ${c}; identify state, trust boundaries, dependencies, and error semantics. Separate framework behavior from the underlying architectural contract.`
        : kind === "Trade-off"
        ? `${t.decisions} Compare quality, latency, cost, security, operability, and portability, then justify the simplest design that meets measured requirements.`
        : kind === "Debugging"
        ? `Reproduce with a fixed trace; inspect inputs and intermediate outputs around ${c}; segment by version, tenant, source, and query class; compare offline and production metrics; mitigate; then add a regression test.`
        : `Treat every input and output around ${c} as potentially untrusted. Enforce authorization outside the model, validate schemas, minimize privileges, isolate tenants, audit decisions, and adversarially test injection and confused-deputy paths.`;
      md += `### Q${qnum}. ${makeQ(c)}\n\n`;
      md += `**Difficulty:** ${difficulty}  \n**Interview type:** ${interviewType}  \n**Concepts tested:** ${c}, ${kind.toLowerCase()}\n\n`;
      md += `**Strong answer:** ${answer}\n\n`;
      md += `**Probe:** What changes at 100x scale, during partial failure, or under an adversarial input?\n\n`;
      inventory.push([qnum, t.name, c, kind, difficulty]);
    }
  }
}

md += `# Practical Exercises and Debugging Drills\n+
## Secure RAG Request Pseudocode

\`\`\`python
def answer(request, principal):
    policy = authorize(principal, action="search", tenant=request.tenant)
    query = normalize_and_classify(request.question)
    candidates = retrieve(query, filters=policy.mandatory_filters)
    safe_candidates = [sanitize_untrusted_text(c) for c in candidates]
    ranked = rerank(query, safe_candidates)
    context = build_context(ranked, token_budget=6000, preserve_citations=True)
    result = generate_with_abstention(query, context)
    verified = verify_claim_citations(result, context)
    audit(principal, query, ranked, verified)
    return verified
\`\`\`

## MCP Review Drill

A remote MCP server is bound to all interfaces, accepts any Origin, trusts tool descriptions, logs bearer tokens, and forwards the user's token to an upstream API. Identify the risks.

**Strong answer:** Require network restriction and Origin validation; authenticate and authorize; never treat descriptions as trusted policy; validate tool inputs/outputs; redact secrets; avoid token passthrough; audience-bind tokens; minimize scopes; add consent, audit, and confused-deputy tests.

## Agent Side-Effect Drill

An agent charges a card, times out before checkpointing, and repeats the node after resume.

**Strong answer:** Checkpointing alone does not guarantee exactly-once external effects. Use an idempotency key tied to the business operation, persist intent/result, reconcile ambiguous outcomes, and require approval above risk thresholds.

# Mock Interview Sets

## Beginner Round
- Define RAG and describe its basic pipeline.
- Compare dense and sparse retrieval.
- Distinguish MCP tools, resources, and prompts.
- Explain when an agent is unnecessary.

## Senior Round
- Diagnose a RAG system whose retrieval recall improved while answer accuracy declined.
- Design authorization for a multi-tenant remote MCP server.
- Explain durable execution and idempotent side effects in LangGraph.
- Decide between one agent, a deterministic workflow, and a multi-agent system.

## Staff / Architect Round
- Define an enterprise evaluation and governance platform spanning multiple frameworks.
- Design a migration strategy that minimizes framework lock-in.
- Threat-model agentic RAG with third-party MCP servers.
- Establish SLOs, budgets, ownership, and incident response for a global AI platform.

# Glossary

- **Agent:** A model-driven loop that selects actions using tools and state.
- **BM25:** A lexical ranking function based on term frequency and inverse document frequency.
- **Chunk:** A retrievable unit derived from a source document.
- **Cross-encoder:** A reranker that jointly scores a query and candidate.
- **Embedding:** A vector representation used for similarity-based retrieval.
- **Faithfulness / groundedness:** Degree to which an answer is supported by provided evidence.
- **MCP client:** A protocol component maintaining a connection to one MCP server.
- **MCP host:** The application coordinating clients, user experience, consent, and policy.
- **MCP server:** A program exposing MCP capabilities.
- **Reranker:** A higher-precision stage that reorders retrieved candidates.
- **Retriever:** A component that selects candidate evidence.
- **Tool:** A callable capability that can compute or cause an action.

# References

`;
for (const [label, url] of sources) md += `- [${label}](${url})\n`;

md += `\n# Scope and Limitations\n\nThis edition contains **${qnum} questions**. The question bank maximizes conceptual breadth without repeating identical answers under cosmetic wording. Framework APIs and protocol specifications continue to evolve; verify implementation details against the linked official documentation. Health, legal, financial, and security scenarios require domain experts and organizational controls beyond an interview guide.\n`;

const inventoryMd = [
  "# Interview Question Inventory",
  "",
  `Generated: ${researchDate}`,
  "",
  `Total questions: ${qnum}`,
  "",
  "| # | Topic | Concept / Scenario | Category | Difficulty |",
  "|---:|---|---|---|---|",
  ...inventory.map(r => `| ${r[0]} | ${esc(r[1])} | ${esc(r[2])} | ${r[3]} | ${r[4]} |`)
].join("\n");

fs.writeFileSync(path.join(out, "interview-prep-guide.md"), md);
fs.writeFileSync(path.join(out, "interview-prep-assets", "question-inventory.md"), inventoryMd);

marked.setOptions({ gfm: true });
let body = marked.parse(md);
let toc = "";
const headingRegex = /<h([12])>(.*?)<\/h\1>/g;
body = body.replace(headingRegex, (_, level, inner) => {
  const plain = inner.replace(/<[^>]+>/g, "");
  const id = slug(plain);
  if (level === "1") toc += `<li class="toc1"><a href="#${id}">${plain}</a></li>`;
  else toc += `<li class="toc2"><a href="#${id}">${plain}</a></li>`;
  return `<h${level} id="${id}">${inner}</h${level}>`;
});

const html = `<!doctype html><html><head><meta charset="utf-8"><title>RAG, MCP & Agentic AI Interview Handbook</title>
<style>
@page { size: A4; margin: 18mm 15mm 18mm; @bottom-center { content: counter(page); } }
* { box-sizing: border-box; } body { font-family: Inter, Arial, sans-serif; color:#172033; font-size:9.2pt; line-height:1.42; }
h1 { color:#102a43; font-size:23pt; border-bottom:3px solid #2f80ed; padding-bottom:6px; page-break-before:always; }
h1:first-child { page-break-before:avoid; font-size:32pt; border:0; margin-top:58mm; }
h2 { color:#145da0; font-size:15pt; margin-top:20px; page-break-after:avoid; }
h3 { color:#1e3a5f; font-size:11.5pt; page-break-after:avoid; }
h4 { color:#355c7d; font-size:10pt; margin-bottom:3px; page-break-after:avoid; }
p, li { orphans:3; widows:3; } a { color:#145da0; text-decoration:none; }
blockquote { border-left:4px solid #2f80ed; background:#eef6ff; padding:8px 12px; margin:10px 0; }
table { border-collapse:collapse; width:100%; margin:10px 0; font-size:8.2pt; }
th { background:#173f5f; color:white; } th, td { border:1px solid #b8c6d1; padding:5px; vertical-align:top; }
tr:nth-child(even) td { background:#f5f8fb; }
code { font-family:"SFMono-Regular",Consolas,monospace; background:#eef1f5; padding:1px 3px; }
pre { background:#132238; color:#e6edf3; padding:11px; border-radius:5px; white-space:pre-wrap; page-break-inside:avoid; font-size:7.5pt; }
.toc { page-break-after:always; } .toc h1 { page-break-before:avoid; } .toc ul { list-style:none; padding:0; columns:2; column-gap:20px; }
.toc li { break-inside:avoid; margin:3px 0; } .toc2 { padding-left:12px; font-size:8pt; }
.meta { background:#f3f7fb; border:1px solid #c6d7e6; padding:10px; border-radius:6px; }
</style></head><body>
<div class="meta"><strong>Research date:</strong> ${researchDate}<br><strong>MCP baseline:</strong> 2025-06-18<br><strong>Questions:</strong> ${qnum}</div>
<div class="toc"><h1>Table of Contents</h1><ul>${toc}</ul></div>
${body}</body></html>`;
fs.writeFileSync(path.join(out, "interview-prep-assets", "interview-prep-guide.html"), html);

console.log(JSON.stringify({ questionCount: qnum, topics: topics.length, scenarios: scenarios.length }));
