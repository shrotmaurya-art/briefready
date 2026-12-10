import { z } from "zod";
import { errorEnvelopeSchema } from "../schemas/common";
import {
  acceptInvitationEnvelopeSchema,
  addProjectMemberResponseSchema,
  createClientInvitationResponseSchema,
  createProjectResponseSchema,
  createWorkspaceInvitationResponseSchema,
  deleteProjectResponseSchema,
  getProjectResponseSchema,
  invitationPreviewEnvelopeSchema,
  listProjectMembersResponseSchema,
  listProjectsResponseSchema,
  listWorkspaceMembersResponseSchema,
  listWorkspacesResponseSchema,
  onboardingWorkspaceResponseSchema,
  updateProjectResponseSchema,
  removeMemberResponseSchema,
  removeProjectMemberResponseSchema,
  revokeProjectInvitationResponseSchema,
  revokeWorkspaceInvitationResponseSchema,
  updateMemberRoleResponseSchema,
} from "../schemas/platform";

import postOnboardingWorkspace from "./platform/post-onboarding-workspace.json";
import getWorkspaces from "./platform/get-workspaces.json";
import getWorkspaceMembers from "./platform/get-workspace-members.json";
import patchWorkspaceMemberRole from "./platform/patch-workspace-member-role.json";
import deleteWorkspaceMember from "./platform/delete-workspace-member.json";
import postWorkspaceInvitation from "./platform/post-workspace-invitation.json";
import postWorkspaceInvitationRevoke from "./platform/post-workspace-invitation-revoke.json";
import getInvitationPreview from "./platform/get-invitation-preview.json";
import postInvitationAccept from "./platform/post-invitation-accept.json";
import postProject from "./platform/post-project.json";
import getWorkspaceProjects from "./platform/get-workspace-projects.json";
import getProject from "./platform/get-project.json";
import patchProject from "./platform/patch-project.json";
import deleteProject from "./platform/delete-project.json";
import getProjectMembers from "./platform/get-project-members.json";
import postProjectMember from "./platform/post-project-member.json";
import deleteProjectMember from "./platform/delete-project-member.json";
import postProjectClientInvitation from "./platform/post-project-client-invitation.json";
import postProjectInvitationRevoke from "./platform/post-project-invitation-revoke.json";
import errorForbidden from "./platform/error-forbidden.json";

export type FixtureEntry = {
  name: string;
  data: unknown;
  schema: z.ZodTypeAny;
};

export const platformFixtures: FixtureEntry[] = [
  { name: "post-onboarding-workspace", data: postOnboardingWorkspace, schema: onboardingWorkspaceResponseSchema },
  { name: "get-workspaces", data: getWorkspaces, schema: listWorkspacesResponseSchema },
  { name: "get-workspace-members", data: getWorkspaceMembers, schema: listWorkspaceMembersResponseSchema },
  { name: "patch-workspace-member-role", data: patchWorkspaceMemberRole, schema: updateMemberRoleResponseSchema },
  { name: "delete-workspace-member", data: deleteWorkspaceMember, schema: removeMemberResponseSchema },
  { name: "post-workspace-invitation", data: postWorkspaceInvitation, schema: createWorkspaceInvitationResponseSchema },
  { name: "post-workspace-invitation-revoke", data: postWorkspaceInvitationRevoke, schema: revokeWorkspaceInvitationResponseSchema },
  { name: "get-invitation-preview", data: getInvitationPreview, schema: invitationPreviewEnvelopeSchema },
  { name: "post-invitation-accept", data: postInvitationAccept, schema: acceptInvitationEnvelopeSchema },
  { name: "post-project", data: postProject, schema: createProjectResponseSchema },
  { name: "get-workspace-projects", data: getWorkspaceProjects, schema: listProjectsResponseSchema },
  { name: "get-project", data: getProject, schema: getProjectResponseSchema },
  { name: "patch-project", data: patchProject, schema: updateProjectResponseSchema },
  { name: "delete-project", data: deleteProject, schema: deleteProjectResponseSchema },
  { name: "get-project-members", data: getProjectMembers, schema: listProjectMembersResponseSchema },
  { name: "post-project-member", data: postProjectMember, schema: addProjectMemberResponseSchema },
  { name: "delete-project-member", data: deleteProjectMember, schema: removeProjectMemberResponseSchema },
  { name: "post-project-client-invitation", data: postProjectClientInvitation, schema: createClientInvitationResponseSchema },
  { name: "post-project-invitation-revoke", data: postProjectInvitationRevoke, schema: revokeProjectInvitationResponseSchema },
  { name: "error-forbidden", data: errorForbidden, schema: errorEnvelopeSchema },
];
