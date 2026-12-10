import { TEAM_ROLES } from "./capabilities";
import type { Capability, Role, WorkspaceRole } from "./capabilities";
import { PERMISSION_MATRIX } from "./matrix";
import type { Scope } from "./matrix";

export type MemberKind = "team" | "client";

export interface AccessSubject {
  workspace_role: WorkspaceRole | null | undefined;
  member_kind: MemberKind;
  is_assigned: boolean;
}

export interface AccessDecision {
  allowed: boolean;
  scope: Scope;
  read_only: boolean;
}

const DENIED: AccessDecision = {
  allowed: false,
  scope: "none",
  read_only: false,
};

const TEAM_ROLE_SET = new Set<string>(TEAM_ROLES);
const CLIENT_SCOPES = new Set<Scope>(["own", "shared", "client_side"]);
const ASSIGNED_SCOPES = new Set<Scope>(["own", "read", "shared", "client_side"]);

export function can(role: Role, capability: Capability): Scope {
  if (!Object.prototype.hasOwnProperty.call(PERMISSION_MATRIX, capability)) {
    return "none";
  }

  const row = PERMISSION_MATRIX[capability];
  if (!Object.prototype.hasOwnProperty.call(row, role)) {
    return "none";
  }

  return row[role];
}

export function resolveAccess(
  subject: AccessSubject,
  capability: Capability,
): AccessDecision {
  if (!subject || typeof subject !== "object") {
    return DENIED;
  }

  if (subject.member_kind === "client") {
    const scope = can("client", capability);
    if (!CLIENT_SCOPES.has(scope) || subject.is_assigned !== true) {
      return DENIED;
    }
    return {
      allowed: true,
      scope,
      read_only: false,
    };
  }

  if (subject.member_kind === "team") {
    if (
      typeof subject.workspace_role !== "string" ||
      !TEAM_ROLE_SET.has(subject.workspace_role)
    ) {
      return DENIED;
    }

    const scope = can(subject.workspace_role, capability);
    if (scope === "none") {
      return DENIED;
    }

    if (scope === "all") {
      return {
        allowed: true,
        scope: "all",
        read_only: false,
      };
    }

    if (ASSIGNED_SCOPES.has(scope) && subject.is_assigned === true) {
      return {
        allowed: true,
        scope,
        read_only: scope === "read",
      };
    }

    return DENIED;
  }

  return DENIED;
}
