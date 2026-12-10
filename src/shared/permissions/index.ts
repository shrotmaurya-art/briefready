export {
  CAPABILITIES,
  ROLES,
  TEAM_ROLES,
  type Capability,
  type Role,
  type WorkspaceRole,
} from "./capabilities";
export {
  PERMISSION_MATRIX,
  SCOPES,
  type PermissionMatrix,
  type Scope,
} from "./matrix";
export {
  can,
  resolveAccess,
  type AccessDecision,
  type AccessSubject,
  type MemberKind,
} from "./resolve";
