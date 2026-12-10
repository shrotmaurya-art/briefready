import {
  analysisResponseSchema,
  createAnalysisRequestSchema,
  listAnalysesResponseSchema,
  originalRequestResponseSchema,
  type AnalysisDto,
  type CreateAnalysisRequest,
  type OriginalRequestDto,
} from '@/shared/schemas/analysis';
import getAnalysisFixture from '@/shared/fixtures/analysis/get-analysis.json';
import getOriginalRequestFixture from '@/shared/fixtures/analysis/get-original-request.json';

export interface SamplePreset {
  key: string;
  label: string;
  text: string;
}

export const SAMPLE_REQUEST_PRESETS: readonly SamplePreset[] = [
  {
    key: 'modern-website',
    label: 'Short vague request (PDF example)',
    text: 'Build a modern website quickly',
  },
  {
    key: 'ecommerce-custom',
    label: 'E-commerce + loyalty & referrals',
    text: 'We need an online store with customer accounts, a shopping cart, and online payments. We also want a custom loyalty points system where shoppers earn points on purchases, and referral rewards when they invite friends. It should be user-friendly and launch before the holiday season.',
  },
  {
    key: 'contradictory-hedged',
    label: 'Contradictory & hedged request',
    text: 'Build one simple page with a full multi-vendor marketplace, maybe with dark mode, would be nice if it is done ASAP.',
  },
];

export interface ClientOptions {
  mock?: boolean;
}

async function parseJsonEnvelope<T>(
  response: Response,
  schema: { safeParse: (data: unknown) => { success: true; data: { ok: true; data: T } } | { success: false; error: unknown } },
): Promise<T> {
  const json: unknown = await response.json();
  if (!response.ok) {
    const errObj = json as { error?: { message?: string; code?: string } };
    throw new Error(errObj?.error?.message ?? `Request failed (${response.status})`);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Response failed contract validation.');
  }
  return parsed.data.data;
}

export async function fetchOriginalRequest(
  projectId: string,
  options?: ClientOptions,
): Promise<OriginalRequestDto> {
  if (options?.mock) {
    const parsed = originalRequestResponseSchema.parse(getOriginalRequestFixture);
    return { ...parsed.data, project_id: projectId };
  }

  const res = await fetch(`/api/projects/${projectId}/original-request`);
  return parseJsonEnvelope(res, originalRequestResponseSchema);
}

export async function fetchLatestAnalysis(
  projectId: string,
  options?: ClientOptions,
): Promise<AnalysisDto | null> {
  if (options?.mock) {
    const parsed = analysisResponseSchema.parse(getAnalysisFixture);
    return { ...parsed.data, project_id: projectId };
  }

  const listRes = await fetch(`/api/projects/${projectId}/analyses`);
  const summaries = await parseJsonEnvelope(listRes, listAnalysesResponseSchema);
  if (summaries.length === 0) {
    return null;
  }
  const latest = summaries[0];
  const detailRes = await fetch(`/api/projects/${projectId}/analyses/${latest.id}`);
  return parseJsonEnvelope(detailRes, analysisResponseSchema);
}

export async function runProjectAnalysis(
  projectId: string,
  input: CreateAnalysisRequest,
  options?: ClientOptions,
): Promise<AnalysisDto> {
  const body = createAnalysisRequestSchema.parse(input);

  if (options?.mock) {
    const parsed = analysisResponseSchema.parse(getAnalysisFixture);
    return { ...parsed.data, project_id: projectId };
  }

  const res = await fetch(`/api/projects/${projectId}/analyses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJsonEnvelope(res, analysisResponseSchema);
}
