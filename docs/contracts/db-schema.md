#### 7.2 Database schema contract

Columns without a mark come from PDF Section 7. A dagger marks a column that is proposed because the PDF names the table but not every column. Conventions: uuid primary keys; created_at as UTC timestamp; status and label values stored as lowercase snake_case text with check constraints; versioned data is never deleted; row writes follow the writer column.
| Table (writer) | Columns |
| --- | --- |
| profiles (A) | id (same as the auth user id), email, full_name†, created_at† |
| workspaces (A) | id, name, type† (personal or team), created_by†, created_at† |
| workspace_members (A) | id, workspace_id, user_id, role (owner, admin, project_manager, developer, designer, viewer), created_at†; unique per workspace and user |
| workspace_invitations (A) | id, workspace_id, email, role, token_hash†, status† (pending, accepted, revoked, expired), expires_at†, invited_by†, accepted_at†, created_at† |
| projects (A) | id, workspace_id, name, description†, client_name†, client_email†, status† (active, archived), created_by†, created_at† |
| project_members (A) | id, project_id, user_id, member_kind† (team or client), project_role†, added_by†, created_at†; unique per project and user |
| project_invitations (A) | id, project_id, email, token_hash†, status†, expires_at†, invited_by†, accepted_at†, created_at† |
| original_requests (B) | id, project_id, text, created_by†, created_at†. Read-only after insert |
| analysis_versions (B) | id, project_id, original_request_id†, version_no, trigger† (initial or reanalysis), input_hash, idempotency_key† (unique per project), status (pending, succeeded, failed), result (validated JSON), error_message†, prompt_version†, created_by†, created_at |
| requirements (B) | id, project_id, analysis_version_id, item_key†, label (confirmed, unclear, missing), kind†, description, quote, quote_start†, quote_end†, evidence_source (request or response id), evidence_source_type†, quote_verified, trust_source† (client_said or added_by_you), module_key†, review_status, internal_note† |
| questions (B inserts, C updates) | id, project_id, analysis_version_id, text, priority† (high, medium, low), answer_options†, linked_item_keys†, status† (draft, published, answered, closed), published_by†, published_at†, created_at† |
| client_responses (C) | id, question_id, project_id†, answer, source (portal, recorded_whatsapp, recorded_email, recorded_phone), submitted_by, recorded_by, created_at |
| project_briefs (B writes content, C changes status through one function) | id, project_id, version_no, analysis_version_id, content, status (draft, in_review, approved), created_by†, approved_at, created_at† |
| approvals (C) | id, project_id, item_type, item_id, version_id, approved_by, role, side† (developer or client), decision (approved, changes_requested)†, comment, decided_at |
| tasks (C) | id, project_id, title, description†, assignee_id†, priority†, due_date†, status (not_started, in_progress, under_review, completed, blocked), is_milestone†, created_by†, created_at†, updated_at† |
| activity_logs (C, through the logger only) | id, workspace_id†, project_id, actor_id†, action†, entity_type†, entity_id†, version_id†, metadata†, created_at |
| resources (C) | id, project_id, uploaded_by, file_name, file_type, size, category, storage_path, status† (pending, active), created_at |
| resource_permissions (C) | id, resource_id, visibility† (team_only or client_shared), created_by†, created_at† |

Not created in this build [FUTURE]: designs, change_requests, milestones, agreements, payments. Milestones are tasks with is_milestone set.
