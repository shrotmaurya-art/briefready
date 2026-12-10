import { z } from 'zod';

const uuidSchema = z.string().uuid();
const isoDateSchema = z.string().datetime({ offset: true });

function okEnvelope<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.strictObject({
    ok: z.literal(true),
    data: dataSchema,
  });
}

// ---------------------------------------------------------------------------
// Constants & Enums
// ---------------------------------------------------------------------------

export const REQUIREMENT_LABELS = ['confirmed', 'unclear', 'missing'] as const;
export const requirementLabelSchema = z.enum(REQUIREMENT_LABELS);
export type RequirementLabel = z.infer<typeof requirementLabelSchema>;

export const REQUIREMENT_KINDS = [
  'deliverable',
  'feature',
  'constraint',
  'date',
  'responsibility',
  'design',
  'content',
  'scope',
  'other',
] as const;
export const requirementKindSchema = z.enum(REQUIREMENT_KINDS);
export type RequirementKind = z.infer<typeof requirementKindSchema>;

export const TRUST_SOURCES = ['client_said', 'added_by_you'] as const;
export const trustSourceSchema = z.enum(TRUST_SOURCES);
export type TrustSource = z.infer<typeof trustSourceSchema>;

export const REVIEW_STATUSES = ['pending', 'accepted', 'edited', 'rejected'] as const;
export const reviewStatusSchema = z.enum(REVIEW_STATUSES);
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;

export const EVIDENCE_SOURCE_TYPES = ['request', 'response'] as const;
export const evidenceSourceTypeSchema = z.enum(EVIDENCE_SOURCE_TYPES);
export type EvidenceSourceType = z.infer<typeof evidenceSourceTypeSchema>;

export const MODULE_TYPES = ['standard', 'custom'] as const;
export const moduleTypeSchema = z.enum(MODULE_TYPES);
export type ModuleType = z.infer<typeof moduleTypeSchema>;

export const PRIORITIES = ['high', 'medium', 'low'] as const;
export const prioritySchema = z.enum(PRIORITIES);
export type Priority = z.infer<typeof prioritySchema>;

export const ANALYSIS_TRIGGERS = ['initial', 'reanalysis'] as const;
export const analysisTriggerSchema = z.enum(ANALYSIS_TRIGGERS);
export type AnalysisTrigger = z.infer<typeof analysisTriggerSchema>;

export const ANALYSIS_STATUSES = ['pending', 'succeeded', 'failed'] as const;
export const analysisStatusSchema = z.enum(ANALYSIS_STATUSES);
export type AnalysisStatus = z.infer<typeof analysisStatusSchema>;

export const QUESTION_STATUSES = ['draft', 'published', 'answered', 'closed'] as const;
export const questionStatusSchema = z.enum(QUESTION_STATUSES);
export type QuestionStatus = z.infer<typeof questionStatusSchema>;

export const BRIEF_STATUSES = ['draft', 'in_review', 'approved'] as const;
export const briefStatusSchema = z.enum(BRIEF_STATUSES);
export type BriefStatus = z.infer<typeof briefStatusSchema>;

export const BRIEF_SECTION_KEYS = [
  'overview',
  'deliverables',
  'features',
  'design',
  'constraints',
  'timeline',
  'responsibilities',
  'definition_of_done',
  'open_decisions',
] as const;
export const briefSectionKeySchema = z.enum(BRIEF_SECTION_KEYS);
export type BriefSectionKey = z.infer<typeof briefSectionKeySchema>;

export const BRIEF_ITEM_STATES = ['confirmed', 'to_be_confirmed'] as const;
export const briefItemStateSchema = z.enum(BRIEF_ITEM_STATES);
export type BriefItemState = z.infer<typeof briefItemStateSchema>;

export const VAGUE_TERM_SOURCES = ['builtin', 'ai'] as const;
export const vagueTermSourceSchema = z.enum(VAGUE_TERM_SOURCES);
export type VagueTermSource = z.infer<typeof vagueTermSourceSchema>;

export const EXPORT_FORMATS = ['markdown', 'text'] as const;
export const exportFormatSchema = z.enum(EXPORT_FORMATS);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

// ---------------------------------------------------------------------------
// AI JSON Contracts (Raw LLM Output & Stored Server Output)
// ---------------------------------------------------------------------------

export const rawAiItemSchema = z.strictObject({
  id: z.string().min(1),
  label: requirementLabelSchema,
  kind: requirementKindSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  quote: z.string().nullable(),
  why: z.string().min(1),
  decision_key: z.string().min(1).nullable().optional(),
  trigger: z.string().min(1).nullable().optional(),
  module_key: z.string().min(1).nullable().optional(),
});
export type RawAiItem = z.infer<typeof rawAiItemSchema>;

export const aiModuleSchema = z.strictObject({
  key: z.string().min(1),
  name: z.string().min(1),
  type: moduleTypeSchema,
  sub_item_ids: z.array(z.string().min(1)),
  depends_on: z.array(z.string().min(1)),
  unresolved_item_ids: z.array(z.string().min(1)),
});
export type AiModule = z.infer<typeof aiModuleSchema>;

export const rawAiVagueTermSchema = z.strictObject({
  term: z.string().min(1),
  quote: z.string().min(1),
  reason: z.string().min(1),
});
export type RawAiVagueTerm = z.infer<typeof rawAiVagueTermSchema>;

export const rawAiQuestionSchema = z.strictObject({
  id: z.string().min(1),
  text: z.string().min(1),
  priority: prioritySchema,
  linked_item_ids: z.array(z.string().min(1)).min(1),
  answer_options: z.array(z.string().min(1)).max(4),
});
export type RawAiQuestion = z.infer<typeof rawAiQuestionSchema>;

export const aiRecommendationSchema = z.strictObject({
  id: z.string().min(1),
  text: z.string().min(1),
  linked_item_ids: z.array(z.string().min(1)),
});
export type AiRecommendation = z.infer<typeof aiRecommendationSchema>;

function validateAiStructure(
  data: {
    items: Array<{ id: string; label: RequirementLabel; quote: string | null }>;
    questions: Array<{ id: string; linked_item_ids: string[] }>;
  },
  ctx: z.RefinementCtx,
) {
  const itemIds = new Set<string>();
  data.items.forEach((item, index) => {
    if (itemIds.has(item.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate item id "${item.id}"`,
        path: ['items', index, 'id'],
      });
    }
    itemIds.add(item.id);

    const hasQuote = typeof item.quote === 'string' && item.quote.trim().length > 0;
    if ((item.label === 'confirmed' || item.label === 'unclear') && !hasQuote) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Items labeled "${item.label}" must include a non-empty quote`,
        path: ['items', index, 'quote'],
      });
    }
    if (item.label === 'missing' && item.quote !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Missing items must have quote: null',
        path: ['items', index, 'quote'],
      });
    }
  });

  const questionIds = new Set<string>();
  data.questions.forEach((question, index) => {
    if (questionIds.has(question.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Duplicate question id "${question.id}"`,
        path: ['questions', index, 'id'],
      });
    }
    questionIds.add(question.id);

    question.linked_item_ids.forEach((linkedId, linkIdx) => {
      if (!itemIds.has(linkedId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Question links to unknown item id "${linkedId}"`,
          path: ['questions', index, 'linked_item_ids', linkIdx],
        });
      }
    });
  });
}

export const rawAiOutputSchema = z
  .strictObject({
    schema_version: z.literal('1.0'),
    items: z.array(rawAiItemSchema),
    modules: z.array(aiModuleSchema),
    vague_terms: z.array(rawAiVagueTermSchema),
    questions: z.array(rawAiQuestionSchema),
    recommendations: z.array(aiRecommendationSchema),
  })
  .superRefine(validateAiStructure);
export type RawAiOutput = z.infer<typeof rawAiOutputSchema>;

export const storedAiItemSchema = rawAiItemSchema.extend({
  quote_verified: z.boolean(),
  quote_start: z.number().int().nonnegative().nullable(),
  quote_end: z.number().int().nonnegative().nullable(),
  evidence_source_type: evidenceSourceTypeSchema.nullable(),
  evidence_source_id: uuidSchema.nullable(),
  trust_source: trustSourceSchema,
  downgraded_from: z.literal('confirmed').nullable(),
  downgrade_reason: z.string().nullable(),
});
export type StoredAiItem = z.infer<typeof storedAiItemSchema>;

export const storedVagueTermSchema = rawAiVagueTermSchema.extend({
  source: vagueTermSourceSchema,
  start: z.number().int().nonnegative().nullable(),
  end: z.number().int().nonnegative().nullable(),
});
export type StoredVagueTerm = z.infer<typeof storedVagueTermSchema>;

export const aiMetaSchema = z.strictObject({
  prompt_version: z.string().min(1),
  model: z.string().min(1),
  generated_at: isoDateSchema,
  input_hash: z.string().min(1),
});
export type AiMeta = z.infer<typeof aiMetaSchema>;

export const storedAiOutputSchema = z
  .strictObject({
    schema_version: z.literal('1.0'),
    items: z.array(storedAiItemSchema),
    modules: z.array(aiModuleSchema),
    vague_terms: z.array(storedVagueTermSchema),
    questions: z.array(rawAiQuestionSchema).max(8),
    recommendations: z.array(aiRecommendationSchema),
    meta: aiMetaSchema,
  })
  .superRefine(validateAiStructure);
export type StoredAiOutput = z.infer<typeof storedAiOutputSchema>;

// ---------------------------------------------------------------------------
// Shared DTOs (Section 7.6)
// ---------------------------------------------------------------------------

export const originalRequestDtoSchema = z.strictObject({
  id: uuidSchema,
  project_id: uuidSchema,
  text: z.string().min(1),
  created_by: uuidSchema,
  created_at: isoDateSchema,
});
export type OriginalRequestDto = z.infer<typeof originalRequestDtoSchema>;

export const requirementDtoSchema = z.strictObject({
  id: uuidSchema,
  item_key: z.string().min(1),
  label: requirementLabelSchema,
  kind: requirementKindSchema,
  description: z.string().min(1),
  quote: z.string().nullable(),
  quote_start: z.number().int().nonnegative().nullable(),
  quote_end: z.number().int().nonnegative().nullable(),
  quote_verified: z.boolean(),
  evidence_source_type: evidenceSourceTypeSchema.nullable(),
  evidence_source_id: uuidSchema.nullable(),
  trust_source: trustSourceSchema,
  module_key: z.string().nullable(),
  review_status: reviewStatusSchema,
  internal_note: z.string().nullable(),
});
export type RequirementDto = z.infer<typeof requirementDtoSchema>;

export const analysisQuestionDraftDtoSchema = z.strictObject({
  id: uuidSchema,
  text: z.string().min(1),
  priority: prioritySchema,
  answer_options: z.array(z.string().min(1)).max(4),
  linked_item_keys: z.array(z.string().min(1)).min(1),
  status: questionStatusSchema,
  published_at: isoDateSchema.nullable(),
});
export type AnalysisQuestionDraftDto = z.infer<typeof analysisQuestionDraftDtoSchema>;

export const analysisSummaryDtoSchema = z.strictObject({
  id: uuidSchema,
  project_id: uuidSchema,
  version_no: z.number().int().positive(),
  trigger: analysisTriggerSchema,
  status: analysisStatusSchema,
  error_message: z.string().nullable(),
  prompt_version: z.string().nullable(),
  created_at: isoDateSchema,
});
export type AnalysisSummaryDto = z.infer<typeof analysisSummaryDtoSchema>;

export const analysisDtoSchema = analysisSummaryDtoSchema.extend({
  requirements: z.array(requirementDtoSchema),
  modules: z.array(aiModuleSchema),
  vague_terms: z.array(storedVagueTermSchema),
  questions: z.array(analysisQuestionDraftDtoSchema),
  recommendations: z.array(aiRecommendationSchema),
});
export type AnalysisDto = z.infer<typeof analysisDtoSchema>;

export const diffChangedItemSchema = z.strictObject({
  item_key: z.string().min(1),
  before: requirementDtoSchema,
  after: requirementDtoSchema,
  changed_fields: z.array(z.string().min(1)).min(1),
});

export const diffDtoSchema = z.strictObject({
  from_version_id: uuidSchema,
  to_version_id: uuidSchema,
  added: z.array(requirementDtoSchema),
  removed: z.array(requirementDtoSchema),
  changed: z.array(diffChangedItemSchema),
});
export type DiffDto = z.infer<typeof diffDtoSchema>;

export const briefEntrySchema = z.strictObject({
  text: z.string().min(1),
  state: briefItemStateSchema,
  source_item_key: z.string().min(1).nullable(),
  note: z.string().nullable().optional(),
});
export type BriefEntry = z.infer<typeof briefEntrySchema>;

export const briefSectionSchema = z.strictObject({
  key: briefSectionKeySchema,
  title: z.string().min(1),
  entries: z.array(briefEntrySchema),
});
export type BriefSection = z.infer<typeof briefSectionSchema>;

export const briefContentSchema = z.strictObject({
  sections: z.array(briefSectionSchema).length(BRIEF_SECTION_KEYS.length),
  checklist: z.array(briefEntrySchema),
});
export type BriefContent = z.infer<typeof briefContentSchema>;

export const briefSummaryDtoSchema = z.strictObject({
  id: uuidSchema,
  version_no: z.number().int().positive(),
  status: briefStatusSchema,
  analysis_version_id: uuidSchema,
  approved_at: isoDateSchema.nullable(),
  created_at: isoDateSchema,
});
export type BriefSummaryDto = z.infer<typeof briefSummaryDtoSchema>;

export const briefDtoSchema = briefSummaryDtoSchema.extend({
  content: briefContentSchema,
});
export type BriefDto = z.infer<typeof briefDtoSchema>;

export const exportBriefDtoSchema = z.strictObject({
  format: exportFormatSchema,
  text: z.string().min(1),
});
export type ExportBriefDto = z.infer<typeof exportBriefDtoSchema>;

// ---------------------------------------------------------------------------
// Endpoint Request & Response Envelope Schemas (Section 7.5)
// ---------------------------------------------------------------------------

export const createAnalysisRequestSchema = z
  .strictObject({
    trigger: analysisTriggerSchema,
    request_text: z.string().trim().min(1).optional(),
    idempotency_key: z.string().trim().min(1).max(128),
  })
  .superRefine((data, ctx) => {
    if (data.trigger === 'initial' && !data.request_text) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'request_text is required when trigger is initial',
        path: ['request_text'],
      });
    }
  });
export type CreateAnalysisRequest = z.infer<typeof createAnalysisRequestSchema>;

export const analysisResponseSchema = okEnvelope(analysisDtoSchema);
export const listAnalysesResponseSchema = okEnvelope(z.array(analysisSummaryDtoSchema));

export const compareAnalysesQuerySchema = z.strictObject({
  from: uuidSchema,
  to: uuidSchema,
});
export const compareAnalysesResponseSchema = okEnvelope(diffDtoSchema);

export const originalRequestResponseSchema = okEnvelope(originalRequestDtoSchema);

export const createRequirementRequestSchema = z.strictObject({
  kind: requirementKindSchema,
  label: requirementLabelSchema,
  description: z.string().trim().min(1),
  quote: z.string().trim().min(1).nullable().optional(),
  module_key: z.string().trim().min(1).nullable().optional(),
  internal_note: z.string().nullable().optional(),
});
export type CreateRequirementRequest = z.infer<typeof createRequirementRequestSchema>;

export const updateRequirementRequestSchema = z
  .strictObject({
    label: requirementLabelSchema.optional(),
    description: z.string().trim().min(1).optional(),
    quote: z.string().trim().min(1).nullable().optional(),
    review_status: reviewStatusSchema.optional(),
    internal_note: z.string().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });
export type UpdateRequirementRequest = z.infer<typeof updateRequirementRequestSchema>;

export const requirementResponseSchema = okEnvelope(requirementDtoSchema);

export const generateBriefRequestSchema = z.strictObject({
  analysis_version_id: uuidSchema,
});
export type GenerateBriefRequest = z.infer<typeof generateBriefRequestSchema>;

export const createBriefRequestSchema = z.strictObject({
  analysis_version_id: uuidSchema,
  content: briefContentSchema,
});
export type CreateBriefRequest = z.infer<typeof createBriefRequestSchema>;

export const briefResponseSchema = okEnvelope(briefDtoSchema);
export const listBriefsResponseSchema = okEnvelope(z.array(briefSummaryDtoSchema));

export const exportBriefQuerySchema = z.strictObject({
  format: exportFormatSchema.default('markdown'),
});
export const exportBriefResponseSchema = okEnvelope(exportBriefDtoSchema);
