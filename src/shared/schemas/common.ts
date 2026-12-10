import { z } from "zod";

export const uuidSchema = z.string().uuid();
export const isoDateSchema = z.string().datetime({ offset: true });

export const workspaceRoleSchema = z.enum([
  "owner",
  "admin",
  "project_manager",
  "developer",
  "designer",
  "viewer",
]);
export type WorkspaceRole = z.infer<typeof workspaceRoleSchema>;

export const memberKindSchema = z.enum(["team", "client"]);
export type MemberKind = z.infer<typeof memberKindSchema>;

export const errorCodeSchema = z.enum([
  "UNAUTHENTICATED",
  "EMAIL_NOT_VERIFIED",
  "FORBIDDEN",
  "NOT_FOUND",
  "VALIDATION_FAILED",
  "CONFLICT",
  "VERSION_LOCKED",
  "INVITATION_INVALID",
  "REQUEST_TOO_LONG",
  "UNSUPPORTED_FILE_TYPE",
  "FILE_TOO_LARGE",
  "RATE_LIMITED",
  "AI_INVALID_OUTPUT",
  "AI_UNAVAILABLE",
  "INTERNAL",
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export function okEnvelope<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.strictObject({
    ok: z.literal(true),
    data: dataSchema,
  });
}

export const errorEnvelopeSchema = z.strictObject({
  ok: z.literal(false),
  error: z.strictObject({
    code: errorCodeSchema,
    message: z.string(),
    details: z.unknown().optional(),
    request_id: z.string(),
  }),
});
export type ErrorEnvelope = z.infer<typeof errorEnvelopeSchema>;
