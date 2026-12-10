import type { AuthUser } from "@/server-core/auth";
import { isMockEnabled } from "@/shared/mock-mode";

export type WorkspaceRole = "owner" | "admin" | "project_manager" | "developer";
export type MemberKind = "team" | "client";

export type ProjectAccess = {
  user: AuthUser;
  project: { id: string };
  role: WorkspaceRole;
  member_kind: MemberKind;
};

const MOCK_ACCESS_USER: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "mock.pm@example.com",
  email_verified: true,
};

export async function requireProjectAccess(
  projectId: string,
  _capability: string,
): Promise<ProjectAccess> {
  void _capability;
  if (isMockEnabled("platform")) {
    return {
      user: MOCK_ACCESS_USER,
      project: { id: projectId },
      role: "project_manager",
      member_kind: "team",
    };
  }
  throw new Error("Not implemented: requireProjectAccess (Task 3.x)");
}

export async function requireWorkspaceRole(
  _workspaceId: string,
  _allowedRoles: WorkspaceRole[],
): Promise<AuthUser> {
  void _workspaceId;
  void _allowedRoles;
  throw new Error("Not implemented: requireWorkspaceRole (Task 3.x)");
}
