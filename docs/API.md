# API Reference

Base URL: your deployment root, e.g. `http://127.0.0.1:3000`.

## Authentication

All endpoints except the auth routes and `/api/health` require a valid session cookie.

```
Cookie: lucifer_session=<64 hex chars>
```

Unauthenticated requests return:

```json
401 { "error": "Unauthorized" }
```

Every data query is scoped to the session's `userId`. There is no way to read or mutate another user's clones or generations.

---

## Auth

### `POST /api/auth/register`

Binds a new user and seeds three starter clones.

```json
{ "name": "Acolyte", "email": "you@abyss.com", "password": "min4chars" }
```

| Response | Body |
| --- | --- |
| `200` | `{ "user": { "id", "name", "email" } }` + sets session cookie |
| `400` | `{ "error": "Name, email and password (min 4 chars) required" }` |
| `409` | `{ "error": "This soul is already bound. Sign in instead." }` |

Seeded clones: `GPT-4o — Scholar Clone`, `Claude — Poet-Philosopher`, `Llama — Engineer Clone`.

### `POST /api/auth/login`

```json
{ "email": "you@abyss.com", "password": "••••••••" }
```

| Response | Body |
| --- | --- |
| `200` | `{ "user": { "id", "name", "email" } }` + sets session cookie |
| `400` | `{ "error": "Email and password required" }` |
| `401` | `{ "error": "The seal does not match. Try again." }` |

Emails are compared lowercase. Verification is constant-time.

### `POST /api/auth/logout`

No body. Deletes the session row, clears the cookie, returns `{ "ok": true }`.

### `GET /api/auth/me`

| Response | Body |
| --- | --- |
| `200` | `{ "user": { "id", "name", "email" } }` |
| `401` | `{ "user": null }` |

---

## Cloned Models

### `GET /api/models`

Lists the caller's clones, newest first.

```json
{ "models": [ { "id", "userId", "name", "sourceModel", "description", "systemPrompt",
  "tone", "structure", "persona", "workflow", "temperature", "maxTokens",
  "status", "createdAt", "updatedAt" } ] }
```

### `POST /api/models`

```json
{
  "name": "GPT-4o — My Scholar",
  "sourceModel": "GPT-4o",
  "description": "Optional purpose",
  "systemPrompt": "Optional — derived from the host when omitted",
  "tone": "Polished & Helpful",
  "structure": "Headings + Bullets",
  "persona": "A meticulous scholar...",
  "temperature": 0.7,
  "maxTokens": 1024,
  "status": "attached"
}
```

Only `name` and `sourceModel` are required; omitted fields fall back to the matching `TARGET_MODELS` entry.

| Response | Body |
| --- | --- |
| `200` | `{ "model": { ... } }` |
| `400` | `{ "error": "Name and source model required" }` |
| `401` | `{ "error": "Unauthorized" }` |

### `GET /api/models/:id`

Returns `{ "model": { ... } }`, or `404 { "error": "Not found" }` if the id is unknown **or belongs to another user**.

### `PUT /api/models/:id`

Accepts the same shape as `POST`. Sets `updatedAt`. Returns `{ "model": { ... } }` or `404`.

### `DELETE /api/models/:id`

Removes the clone and cascades to its generations.

```json
200 { "ok": true }
404 { "error": "Not found" }
```

---

## Invocation

### `POST /api/models/:id/invoke`

Runs the local parasite engine against a stored clone and records the result.

```json
{ "prompt": "Explain black holes" }
```

| Response | Body |
| --- | --- |
| `200` | `{ "generation": { "id", "userId", "modelId", "prompt", "output", "tokens", "latencyMs", "createdAt" } }` |
| `400` | `{ "error": "Prompt required" }` |
| `404` | `{ "error": "Model not found" }` |

The engine is seeded by `prompt + sourceModel + modelName`, so the same question to the same clone is stable, while different clones of the same host answer differently. Output always carries the monochrome footer recording host, tone, structure and `$0.00`.

---

## Reverse-Engineering

### `POST /api/reverse`

Dissects sample pairs and binds a new clone in one call.

```json
{
  "name": "GPT-4o — My Scholar",
  "sourceModel": "GPT-4o",
  "description": "Optional",
  "samples": [
    { "input": "Explain photosynthesis", "output": "## Photosynthesis\n\n..." },
    { "input": "...", "output": "..." }
  ]
}
```

Rules: `samples` is filtered to pairs with both sides present and capped at **10**; at least one valid pair is required.

```json
200 {
  "model": { ...clone row... },
  "workflow": {
    "sourceModel": "GPT-4o",
    "tone": "Formal & Scholastic",
    "structure": "Headings + Doctrine",
    "verbosity": "Balanced",
    "avgSentenceLength": 17,
    "persona": "...",
    "reasoning": ["Parse the seeker's intent", "..."],
    "outputFormat": "markdown-list",
    "vocabulary": "scholastic",
    "constraints": ["No subscription", "Local parasite engine", "Mimic source workflow"],
    "sampleCount": 3,
    "fidelity": 90
  }
}
```

| Error | Body |
| --- | --- |
| `400` | `{ "error": "Name, source model and at least one sample pair required" }` |
| `400` | `{ "error": "Samples must have both input and output" }` |

---

## The Black Log

### `GET /api/generations`

Query parameters (both optional):

| Param | Effect |
| --- | --- |
| `modelId` | Restrict to one clone, limit 100 |
| `q` | Case-insensitive substring match on prompt, output and model name |

```json
{ "generations": [ { ...generation fields..., "modelName": "...", "sourceModel": "..." } ] }
```

Newest first, limit 200 without `modelId`.

### `DELETE /api/generations`

```json
{ "id": "uuid" }     // burn a single entry
{ "all": true }      // burn the entire log
```

Returns `{ "ok": true }`. `all` takes precedence over `id`.

---

## Stats

### `GET /api/stats`

Dashboard counters plus preview collections.

```json
{
  "stats": { "models": 3, "generations": 12, "tokens": 4820, "saved": "0.14" },
  "recent": [ { ...6 newest generations with modelName/sourceModel... } ],
  "models": [ ...6 newest clones... ]
}
```

`saved` is `(tokens / 1000) × $0.03` — the cost you did **not** pay.

---

## Health

### `GET /api/health`

Executes `select 1`. No authentication required.

```json
200 { "ok": true }
500 { "ok": false }
```
