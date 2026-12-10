import type { z } from 'zod';
import {
  analysisResponseSchema,
  briefResponseSchema,
  compareAnalysesResponseSchema,
  exportBriefResponseSchema,
  listAnalysesResponseSchema,
  listBriefsResponseSchema,
  originalRequestResponseSchema,
  rawAiOutputSchema,
  requirementResponseSchema,
  storedAiOutputSchema,
} from '../schemas/analysis';

import aiRawOutput from './analysis/ai-raw-output.json';
import aiStoredOutput from './analysis/ai-stored-output.json';
import getAnalyses from './analysis/get-analyses.json';
import getAnalysesCompare from './analysis/get-analyses-compare.json';
import getAnalysis from './analysis/get-analysis.json';
import getBrief from './analysis/get-brief.json';
import getBriefExport from './analysis/get-brief-export.json';
import getBriefs from './analysis/get-briefs.json';
import getOriginalRequest from './analysis/get-original-request.json';
import postRequirement from './analysis/post-requirement.json';

export type FixtureEntry = {
  name: string;
  data: unknown;
  schema: z.ZodTypeAny;
};

export const analysisFixtures: FixtureEntry[] = [
  { name: 'ai-raw-output', data: aiRawOutput, schema: rawAiOutputSchema },
  { name: 'ai-stored-output', data: aiStoredOutput, schema: storedAiOutputSchema },
  { name: 'post-analysis', data: getAnalysis, schema: analysisResponseSchema },
  { name: 'get-analyses', data: getAnalyses, schema: listAnalysesResponseSchema },
  { name: 'get-analysis', data: getAnalysis, schema: analysisResponseSchema },
  { name: 'get-analyses-compare', data: getAnalysesCompare, schema: compareAnalysesResponseSchema },
  { name: 'get-original-request', data: getOriginalRequest, schema: originalRequestResponseSchema },
  { name: 'post-requirement', data: postRequirement, schema: requirementResponseSchema },
  { name: 'patch-requirement', data: postRequirement, schema: requirementResponseSchema },
  { name: 'post-brief-generate', data: getBrief, schema: briefResponseSchema },
  { name: 'post-brief', data: getBrief, schema: briefResponseSchema },
  { name: 'get-briefs', data: getBriefs, schema: listBriefsResponseSchema },
  { name: 'get-brief', data: getBrief, schema: briefResponseSchema },
  { name: 'get-brief-export', data: getBriefExport, schema: exportBriefResponseSchema },
];
