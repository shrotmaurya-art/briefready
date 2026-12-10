export const ROLES = [
  "owner",
  "admin",
  "project_manager",
  "developer",
  "designer",
  "viewer",
  "client",
] as const;

export type Role = (typeof ROLES)[number];

export type WorkspaceRole = Exclude<Role, "client">;

export const TEAM_ROLES: readonly WorkspaceRole[] = [
  "owner",
  "admin",
  "project_manager",
  "developer",
  "designer",
  "viewer",
] as const;

export const CAPABILITIES = [
  "workspace.manage",
  "members.manage",
  "projects.create",
  "projects.assign",
  "projects.view",
  "analysis.manage",
  "questions.manage",
  "questions.answer",
  "notes.view",
  "scope.approve",
  "tasks.manage",
  "tasks.update_status",
  "files.upload",
  "progress_files.view",
] as const;

export type Capability = (typeof CAPABILITIES)[number];
