# Ankush Choudhary | Portfolio and Agent Lab

**Live portfolio:** [ankush-choudhary-ml.artfulfjord256.chatgpt.site](https://ankush-choudhary-ml.artfulfjord256.chatgpt.site)

Use Node.js 22.14 or newer and Python 3. No npm dependencies are required.

- Run `npm run dev` and open http://127.0.0.1:4173/#lab. Restart after changes.
- Run `npm test` to build and test the Worker, matching algorithm, source links and protocol. Provider responses are mocked in tests.
- Run `npm run build` to embed the front end and source ZIP in dist/server/index.js. Run it with a Worker-compatible host. The ZIP omits deployment identity and credentials.

## How a request works

1. The browser supervisor chooses specialist tools based on request type. In generative mode a model also proposes a bounded plan. Only known read-only specialists are allowed. The rule-based route still runs if model planning fails.
2. Project and knowledge searches use BM25 with boosts for project names and technology aliases. The data comes from curated résumé and repository summaries in public/engine.js. Only the GitHub activity tool fetches live repository metadata.
3. The verifier checks linked record IDs and skill associations. Generated answers must cite valid record numbers. Citation checks cannot guarantee semantic correctness. The original records remain visible for review.
4. The role matcher works locally and uses a fixed vocabulary. It compares technical terms, ignores duplicates and favors projects that cover distinct skills. It cannot judge eligibility, proficiency, seniority, context or negation.
5. The trace records calls and elapsed times for this run. Model statistics are shown when available. Follow-up references and the last five questions live in this tab only.

## Model options

Portfolio search works without a model. On-device generation uses the browser's LanguageModel API when supported. It may require a download after user selection. Groq is opt-in. Set GROQ_API_KEY as a secret in the server runtime. GROQ_MODEL is optional. For local work these are environment variables inherited by the dev process. Never put credentials in public files. The browser sends questions and record IDs to /api/generate when Groq is selected. Only matching records are forwarded to the model. Role match stays in the browser. The MCP console sends tool arguments to the server.

Keep the hosted site private. The Groq limiter is per Worker isolate. Before public deployment configure durable rate limits and a provider spending cap.

## MCP

POST /mcp accepts stateless JSON-RPC. The site host handles access. The web console uses the same handler via /api/tools. Use server/discover or initialize, then tools/list and tools/call. For example

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_projects","arguments":{"query":"LangGraph"}}}
```

The seven tools are get_profile, get_experience, search_projects, search_knowledge_base, get_project_architecture, analyze_job_description and get_github_activity. Keep environment keys and personal data out of tool arguments. GitHub may rate limit unauthenticated requests.

## Edits

Update public/index.html, public/engine.js and public/Ankush-Choudhary-Resume.pdf together as experience changes. Styles are in public/style.css and public/lab.css. The animated point field is in public/terrain.js. DM Sans includes its license under public/fonts.
