import { describe, expect, it } from "vitest";
import {
  CAPABILITIES,
  ROLES,
  type Capability,
  type Role,
  type WorkspaceRole,
} from "../capabilities";
import { can, resolveAccess, type MemberKind } from "../resolve";

const EXPECTED_TABLE = {
  "workspace.manage": {
    owner: "all",
    admin: "none",
    project_manager: "none",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "members.manage": {
    owner: "all",
    admin: "all",
    project_manager: "none",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "projects.create": {
    owner: "all",
    admin: "all",
    project_manager: "all",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "projects.assign": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "projects.view": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "own",
    viewer: "own",
    client: "own",
  },
  "analysis.manage": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "questions.manage": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "questions.answer": {
    owner: "none",
    admin: "none",
    project_manager: "none",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "own",
  },
  "notes.view": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "own",
    viewer: "read",
    client: "none",
  },
  "scope.approve": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "client_side",
  },
  "tasks.manage": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "none",
    designer: "none",
    viewer: "none",
    client: "none",
  },
  "tasks.update_status": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "own",
    viewer: "none",
    client: "none",
  },
  "files.upload": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "own",
    viewer: "none",
    client: "own",
  },
  "progress_files.view": {
    owner: "all",
    admin: "all",
    project_manager: "own",
    developer: "own",
    designer: "own",
    viewer: "own",
    client: "shared",
  },
} as const;

describe("permission matrix can()", () => {
  const cells: Array<{
    capability: Capability;
    role: Role;
    expected: string;
  }> = [];

  for (const capability of CAPABILITIES) {
    for (const role of ROLES) {
      cells.push({
        capability,
        role,
        expected: EXPECTED_TABLE[capability][role],
      });
    }
  }

  it("covers all 98 role-by-capability cells", () => {
    expect(cells).toHaveLength(98);
  });

  it.each(cells)(
    "can($role, $capability) === $expected",
    ({ role, capability, expected }) => {
      expect(can(role, capability)).toBe(expected);
    },
  );

  it("denies unknown role or capability", () => {
    expect(can("unknown_role" as Role, "projects.view")).toBe("none");
    expect(can("owner", "unknown.capability" as Capability)).toBe("none");
  });
});

describe("resolveAccess()", () => {
  it("allows owner without project assignment for all-scoped capabilities", () => {
    expect(
      resolveAccess(
        {
          workspace_role: "owner",
          member_kind: "team",
          is_assigned: false,
        },
        "projects.view",
      ),
    ).toEqual({
      allowed: true,
      scope: "all",
      read_only: false,
    });
  });

  it("denies unassigned project_manager for own-scoped capabilities", () => {
    expect(
      resolveAccess(
        {
          workspace_role: "project_manager",
          member_kind: "team",
          is_assigned: false,
        },
        "projects.assign",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });
  });

  it("allows assigned viewer notes.view with read_only true", () => {
    expect(
      resolveAccess(
        {
          workspace_role: "viewer",
          member_kind: "team",
          is_assigned: true,
        },
        "notes.view",
      ),
    ).toEqual({
      allowed: true,
      scope: "read",
      read_only: true,
    });
  });

  it("denies unassigned client for scope.approve", () => {
    expect(
      resolveAccess(
        {
          workspace_role: null,
          member_kind: "client",
          is_assigned: false,
        },
        "scope.approve",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });
  });

  it("allows assigned client for client_side scope.approve", () => {
    expect(
      resolveAccess(
        {
          workspace_role: null,
          member_kind: "client",
          is_assigned: true,
        },
        "scope.approve",
      ),
    ).toEqual({
      allowed: true,
      scope: "client_side",
      read_only: false,
    });
  });

  it("prevents client from using team scopes even if workspace_role is set", () => {
    expect(
      resolveAccess(
        {
          workspace_role: "owner",
          member_kind: "client",
          is_assigned: true,
        },
        "notes.view",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });

    expect(
      resolveAccess(
        {
          workspace_role: "owner",
          member_kind: "client",
          is_assigned: true,
        },
        "workspace.manage",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });
  });

  it("denies unknown inputs", () => {
    expect(
      resolveAccess(
        {
          workspace_role: "unknown_role" as WorkspaceRole,
          member_kind: "team",
          is_assigned: true,
        },
        "projects.view",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });

    expect(
      resolveAccess(
        {
          workspace_role: "owner",
          member_kind: "unknown_kind" as MemberKind,
          is_assigned: true,
        },
        "projects.view",
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });

    expect(
      resolveAccess(
        {
          workspace_role: "owner",
          member_kind: "team",
          is_assigned: true,
        },
        "unknown.capability" as Capability,
      ),
    ).toEqual({
      allowed: false,
      scope: "none",
      read_only: false,
    });
  });
});
