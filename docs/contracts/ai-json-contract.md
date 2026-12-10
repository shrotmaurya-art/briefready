# AI JSON Contract (`J-04`)

> Frozen at **CP0**. Changes after CP0 require a `contract/*` PR with all three developer approvals (Dev A, Dev B, Dev C).

## 1. Overview

BriefReady uses **extract once, render by code**:

1. **Raw LLM Output (`RawAiOutput`)**: Returned by a single server-side Anthropic call, validated by Zod (`rawAiOutputSchema`). If validation fails, the server retries once, then returns `AI_INVALID_OUTPUT` (502).
2. **Stored Result (`StoredAiOutput`)**: Produced on the server after quote verification, vague-term scanning, missing-decision rules, ranking, and capping. **Only this stored shape reaches PostgreSQL (`analysis_versions.result`) and the UI.**

---

## 2. Hard Validation & Trust Rules

1. **No quote, no Confirmed.** Every `confirmed` or `unclear` item must have a non-empty `quote`.
2. **Missing never invents evidence.** Every `missing` item must have `quote: null` and include `decision_key` and `trigger`.
3. **Server-side quote verification.** Code checks `quote` against the source text (original request or client response) ignoring case and extra whitespace. Failed quotes set `quote_verified: false`, downgrade `confirmed` → `unclear`, and record `downgraded_from` + `downgrade_reason`.
4. **Unique IDs.** All `items[].id` (`I-001` style) and `questions[].id` (`Q-001` style) must be unique within an analysis.
5. **Question linkage.** Every question's `linked_item_ids` must be non-empty and reference existing `items[].id` values.
6. **Question cap.** After post-processing, at most **8** questions remain per round.
7. **Developer-only recommendations.** `recommendations[]` are never shown to clients.
8. **AI never acts alone.** The AI never approves, publishes, or sends anything.

---

## 3. Raw Model Output (`RawAiOutput`)

| Field | Type / Rules |
| --- | --- |
| `schema_version` | Fixed literal `"1.0"` |
| `items[]` | `id` (`I-001` style, unique); `label` (`confirmed \| unclear \| missing`); `kind` (`deliverable \| feature \| constraint \| date \| responsibility \| design \| content \| scope \| other`); `title`; `description`; `quote` (non-empty string for `confirmed`/`unclear`, `null` for `missing`); `why`; `decision_key` (optional, for `missing`); `trigger` (optional, for `missing`); `module_key` (optional, string or `null`) |
| `modules[]` | `key`; `name`; `type` (`standard \| custom`); `sub_item_ids` (`string[]`); `depends_on` (`string[]` of module keys); `unresolved_item_ids` (`string[]`) |
| `vague_terms[]` | `term`; `quote`; `reason` |
| `questions[]` | `id` (`Q-001` style, unique); `text` (plain non-technical language); `priority` (`high \| medium \| low`); `linked_item_ids` (non-empty `string[]` of existing item IDs); `answer_options` (0–4 short strings) |
| `recommendations[]` | `id`; `text`; `linked_item_ids` (`string[]`). Developer-only. |

### Worked Example (`"Build a modern website quickly"`)

```json
{
  "schema_version": "1.0",
  "items": [
    {
      "id": "I-001",
      "label": "confirmed",
      "kind": "deliverable",
      "title": "Deliverable: a website",
      "description": "Build a website as the primary deliverable.",
      "quote": "website",
      "why": "Explicitly requested.",
      "module_key": null
    },
    {
      "id": "I-002",
      "label": "unclear",
      "kind": "design",
      "title": "Design style",
      "description": "Client asked for a modern look without visual references.",
      "quote": "modern",
      "why": "Vague term; needs examples.",
      "module_key": null
    },
    {
      "id": "I-003",
      "label": "missing",
      "kind": "scope",
      "title": "Number and type of pages",
      "description": "The request does not specify which pages are needed.",
      "quote": null,
      "why": "Not stated in the request.",
      "decision_key": "pages",
      "trigger": "A website was requested; no pages named.",
      "module_key": null
    }
  ],
  "modules": [],
  "vague_terms": [
    {
      "term": "modern",
      "quote": "modern",
      "reason": "No defined meaning."
    }
  ],
  "questions": [
    {
      "id": "Q-001",
      "text": "Which pages do you need?",
      "priority": "high",
      "linked_item_ids": ["I-003"],
      "answer_options": []
    }
  ],
  "recommendations": []
}
```

---

## 4. Stored Result (`StoredAiOutput`)

Same top-level structure as `RawAiOutput`, with server-computed fields:

- **Per item in `items[]`:**
  - `quote_verified`: `boolean`
  - `quote_start`: `number | null` (0-based character offset in evidence source)
  - `quote_end`: `number | null`
  - `evidence_source_type`: `"request" | "response" | null`
  - `evidence_source_id`: `string | null` (UUID of `original_requests` or `client_responses`)
  - `trust_source`: `"client_said" | "added_by_you"`
  - `downgraded_from`: `"confirmed" | null` (set when quote verification fails)
  - `downgrade_reason`: `string | null`
- **Per item in `vague_terms[]`:**
  - `source`: `"builtin" | "ai"`
  - `start`: `number | null`
  - `end`: `number | null`
- **Top-level `meta`:**
  - `prompt_version`: `string`
  - `model`: `string`
  - `generated_at`: ISO 8601 UTC timestamp
  - `input_hash`: `string`
