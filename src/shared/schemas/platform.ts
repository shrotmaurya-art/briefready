import { z } from "zod";
import {
  isoDateSchema,
  memberKindSchema,
  okEnvelope,
  uuidSchema,
  workspaceRoleSchema,
} from "./common";

export const workspaceTypeSchema = z.enum(["personal", "team"]);
export type WorkspaceType = z.infer<typeof workspaceTypeSchema>;

export const workspaceDtoSchema = z.strictObject({
  id: uuidSchema,
  name: z.string(),
  type: workspaceTypeSchema,
  my_role: workspaceRoleSchema,
});
export type WorkspaceDto = z.infer<typeof workspaceDtoSchema>;

export const memberDtoSchema = z.strictObject({
  id: uuidSchema,
  user_id: uuidSchema,
  full_name: z.string().nullable(),
  email: z.string().email(),
  role: workspaceRoleSchema.nullable(),
  project_role: z.string().nullable(),
  member_kind: memberKindSchema,
});
export type MemberDto = z.infer<typeof memberDtoSchema>;

export const projectStatusSchema = z.enum(["active", "archived"]);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectDtoSchema = z.strictObject({
  id: uuidSchema,
  workspace_id: uuidSchema,
  name: z.string(),
  description: z.string().nullable(),
  client_name: z.string().nullable(),
  client_email: z.string().email().nullable(),
  status: projectStatusSchema,
  stage: z.string().nullable(),
  my_capabilities: z.array(z.string()),
});
export type ProjectDto = z.infer<typeof projectDtoSchema>;

export const invitationStatusSchema = z.enum([
  "pending",
  "accepted",
  "revoked",
  "expired",
]);
export type InvitationStatus = z.infer<typeof invitationStatusSchema>;

export const invitationDtoSchema = z.strictObject({
  id: uuidSchema,
  email: z.string().email(),
  role: workspaceRoleSchema.nullable(),
  status: invitationStatusSchema,
  expires_at: isoDateSchema,
  link: z.string().url().optional(),
});
export type InvitationDto = z.infer<typeof invitationDtoSchema>;

export const onboardingWorkspaceRequestSchema = z.strictObject({
  workspace_type: workspaceTypeSchema,
  name: z.string().min(1),
});
export type OnboardingWorkspaceRequest = z.infer<typeof onboardingWorkspaceRequestSchema>;

export const updateMemberRoleRequestSchema = z.strictObject({
  role: workspaceRoleSchema,
});
export type UpdateMemberRoleRequest = z.infer<typeof updateMemberRoleRequestSchema>;

export const createWorkspaceInvitationRequestSchema = z.strictObject({
  email: z.string().email(),
  role: workspaceRoleSchema,
});
export type CreateWorkspaceInvitationRequest = z.infer<typeof createWorkspaceInvitationRequestSchema>;

export const invitationKindSchema = z.enum(["workspace", "project"]);
export type InvitationKind = z.infer<typeof invitationKindSchema>;

export const invitationPreviewRequestSchema = z.strictObject({
  kind: invitationKindSchema,
  token: z.string().min(1),
});
export type InvitationPreviewRequest = z.infer<typeof invitationPreviewRequestSchema>;

export const invitationPreviewResponseSchema = z.strictObject({
  kind: invitationKindSchema,
  workspace_name: z.string().nullable(),
  project_name: z.string().nullable(),
  email_masked: z.string(),
  status: invitationStatusSchema,
});
export type InvitationPreviewResponse = z.infer<typeof invitationPreviewResponseSchema>;

export const acceptInvitationRequestSchema = z.strictObject({
  kind: invitationKindSchema,
  token: z.string().min(1),
});
export type AcceptInvitationRequest = z.infer<typeof acceptInvitationRequestSchema>;

export const createProjectRequestSchema = z.strictObject({
  workspace_id: uuidSchema,
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  client_name: z.string().nullable().optional(),
  client_email: z.string().email().nullable().optional(),
  member_ids: z.array(uuidSchema),
});
export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;

export const updateProjectRequestSchema = z.strictObject({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  client_name: z.string().nullable().optional(),
  client_email: z.string().email().nullable().optional(),
  status: projectStatusSchema.optional(),
});
export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;

export const addProjectMemberRequestSchema = z.strictObject({
  user_id: uuidSchema,
  project_role: z.string().min(1),
});
export type AddProjectMemberRequest = z.infer<typeof addProjectMemberRequestSchema>;

export const createClientInvitationRequestSchema = z.strictObject({
  email: z.string().email(),
  name: z.string().min(1),
});
export type CreateClientInvitationRequest = z.infer<typeof createClientInvitationRequestSchema>;

export const removedResponseSchema = z.strictObject({
  removed: z.literal(true),
});
export type RemovedResponse = z.infer<typeof removedResponseSchema>;

export const deletedResponseSchema = z.strictObject({
  deleted: z.literal(true),
});
export type DeletedResponse = z.infer<typeof deletedResponseSchema>;

export const acceptInvitationResponseSchema = z.strictObject({
  workspace_id: uuidSchema.optional(),
  project_id: uuidSchema.optional(),
});
export type AcceptInvitationResponse = z.infer<typeof acceptInvitationResponseSchema>;

// Response schemas (ok envelopes) for Dev A endpoints
export const onboardingWorkspaceResponseSchema = okEnvelope(workspaceDtoSchema);
export const listWorkspacesResponseSchema = okEnvelope(z.array(workspaceDtoSchema));
export const listWorkspaceMembersResponseSchema = okEnvelope(z.array(memberDtoSchema));
export const updateMemberRoleResponseSchema = okEnvelope(memberDtoSchema);
export const removeMemberResponseSchema = okEnvelope(removedResponseSchema);
export const createWorkspaceInvitationResponseSchema = okEnvelope(invitationDtoSchema);
export const revokeWorkspaceInvitationResponseSchema = okEnvelope(invitationDtoSchema);
export const invitationPreviewEnvelopeSchema = okEnvelope(invitationPreviewResponseSchema);
export const acceptInvitationEnvelopeSchema = okEnvelope(acceptInvitationResponseSchema);
export const createProjectResponseSchema = okEnvelope(projectDtoSchema);
export const listProjectsResponseSchema = okEnvelope(z.array(projectDtoSchema));
export const getProjectResponseSchema = okEnvelope(projectDtoSchema);
export const updateProjectResponseSchema = okEnvelope(projectDtoSchema);
export const deleteProjectResponseSchema = okEnvelope(deletedResponseSchema);
export const listProjectMembersResponseSchema = okEnvelope(z.array(memberDtoSchema));
export const addProjectMemberResponseSchema = okEnvelope(memberDtoSchema);
export const removeProjectMemberResponseSchema = okEnvelope(memberDtoSchema);
export const createClientInvitationResponseSchema = okEnvelope(invitationDtoSchema);
export const revokeProjectInvitationResponseSchema = okEnvelope(invitationDtoSchema);
