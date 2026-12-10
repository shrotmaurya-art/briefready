#### 7.4 API conventions

Base path /api. JSON bodies and responses. snake_case field names (PD-03). Identifiers are uuids. Timestamps are ISO 8601 UTC strings.
Success envelope: an object with ok = true and a data field. Failure envelope: ok = false and an error object with code, message, optional details (field-level messages) and request_id. The shared helper in server-core builds both; nobody hand-writes them.
Every body is validated with its Zod schema before use. Unknown fields are rejected.
Analysis requests carry an idempotency_key. Repeating the same key returns the existing analysis (no second AI call).
No pagination in the MVP; lists are scoped by project and small.
| Error code | HTTP | Meaning |
| --- | --- | --- |
| UNAUTHENTICATED | 401 | No valid session |
| EMAIL_NOT_VERIFIED | 403 | Action requires a verified email |
| FORBIDDEN | 403 | Role or project membership does not allow the action |
| NOT_FOUND | 404 | Missing, or hidden from this user |
| VALIDATION_FAILED | 422 | Body or query failed its schema; details list the fields |
| CONFLICT | 409 | State conflict (for example a duplicate) |
| VERSION_LOCKED | 409 | The brief version is approved and immutable |
| INVITATION_INVALID | 410 | details.reason is expired, revoked, used, wrong_email or not_found |
| REQUEST_TOO_LONG | 422 | Over the word limit |
| UNSUPPORTED_FILE_TYPE | 415 | File type not allowed |
| FILE_TOO_LARGE | 413 | Over the size limit |
| RATE_LIMITED | 429 | Per-user limit hit |
| AI_INVALID_OUTPUT | 502 | Model output failed validation after one retry; input kept |
| AI_UNAVAILABLE | 503 | Model call failed or timed out; safe to retry |
| INTERNAL | 500 | Unexpected error; request_id logged |
