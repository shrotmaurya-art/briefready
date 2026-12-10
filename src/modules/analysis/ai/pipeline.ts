import { createHash } from 'node:crypto';
import {
  storedAiOutputSchema,
  type AiModule,
  type AiRecommendation,
  type RawAiOutput,
  type RawAiQuestion,
  type StoredAiItem,
  type StoredAiOutput,
  type StoredVagueTerm,
} from '@/shared/schemas/analysis';
import { applyMissingDecisionRules } from './decisions';
import { validateRequestInput } from './input-check';
import { extractWithLlm, type LlmProvider } from './llm-client';
import { rankAndCapQuestions } from './ranker';
import { scanVagueTerms } from './vague-scanner';
import { findQuoteMatch, verifyAllQuotes, type EvidenceSource } from './verifier';

const CONTRADICTION_PAIRS: ReadonlyArray<{
  sideA: readonly string[];
  sideB: readonly string[];
  note: string;
}> = [
  {
    sideA: ['one simple page', 'single page', 'single-page', 'landing page only'],
    sideB: ['marketplace', 'multi-vendor', 'full platform'],
    note: 'Scope contradiction: single/simple page vs full marketplace.',
  },
  {
    sideA: ['no login', 'no accounts', 'without login'],
    sideB: ['customer accounts', 'user accounts', 'user login', 'member portal'],
    note: 'Auth contradiction: no login vs user accounts.',
  },
];

function deduplicateItems(items: readonly StoredAiItem[]): {
  items: StoredAiItem[];
  idMap: Map<string, string>;
} {
  const idMap = new Map<string, string>();
  const deduped: StoredAiItem[] = [];
  const seenKeys = new Map<string, string>();

  for (const item of items) {
    const key = item.decision_key
      ? `decision:${item.decision_key.toLowerCase()}`
      : item.quote
        ? `quote:${item.kind}:${item.quote.trim().toLowerCase()}`
        : `title:${item.kind}:${item.title.trim().toLowerCase()}`;

    const existingId = seenKeys.get(key);
    if (existingId) {
      idMap.set(item.id, existingId);
      continue;
    }

    seenKeys.set(key, item.id);
    idMap.set(item.id, item.id);
    deduped.push(item);
  }

  return { items: deduped, idMap };
}

function remapIds(ids: readonly string[], idMap: Map<string, string>): string[] {
  return Array.from(new Set(ids.map((id) => idMap.get(id) ?? id)));
}

function mergeVagueTerms(
  rawVagueTerms: RawAiOutput['vague_terms'],
  sources: readonly EvidenceSource[],
): StoredVagueTerm[] {
  const merged: StoredVagueTerm[] = [];
  const seen = new Set<string>();

  for (const src of sources) {
    const builtin = scanVagueTerms(src.text);
    for (const finding of builtin) {
      const key = `${finding.term.toLowerCase()}::${finding.quote.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({
        term: finding.term,
        quote: finding.quote,
        reason: finding.reason,
        source: 'builtin',
        start: finding.start,
        end: finding.end,
      });
    }
  }

  for (const aiTerm of rawVagueTerms) {
    const key = `${aiTerm.term.toLowerCase()}::${aiTerm.quote.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    let start: number | null = null;
    let end: number | null = null;
    for (const src of sources) {
      const match = findQuoteMatch(aiTerm.quote, src.text);
      if (match.matched) {
        start = match.start;
        end = match.end;
        break;
      }
    }

    merged.push({
      term: aiTerm.term,
      quote: aiTerm.quote,
      reason: aiTerm.reason,
      source: 'ai',
      start,
      end,
    });
  }

  return merged;
}

function flagContradictions(
  items: readonly StoredAiItem[],
  sources: readonly EvidenceSource[],
): StoredAiItem[] {
  const combinedText = sources.map((s) => s.text.toLowerCase()).join('\n');

  const activeContradictions = CONTRADICTION_PAIRS.filter(
    (pair) =>
      pair.sideA.some((term) => combinedText.includes(term)) &&
      pair.sideB.some((term) => combinedText.includes(term)),
  );

  if (activeContradictions.length === 0) {
    return [...items];
  }

  return items.map((item) => {
    const itemText = `${item.title} ${item.description} ${item.quote ?? ''}`.toLowerCase();
    const matchedPair = activeContradictions.find(
      (pair) =>
        pair.sideA.some((term) => itemText.includes(term)) ||
        pair.sideB.some((term) => itemText.includes(term)),
    );

    if (!matchedPair) {
      return item;
    }

    const wasConfirmed = item.label === 'confirmed';
    return {
      ...item,
      label: 'unclear',
      why: item.why.includes(matchedPair.note)
        ? item.why
        : `${item.why} ${matchedPair.note}`,
      downgraded_from: wasConfirmed ? 'confirmed' : item.downgraded_from,
      downgrade_reason: wasConfirmed ? matchedPair.note : item.downgrade_reason,
    };
  });
}

function normalizeModules(
  modules: readonly AiModule[],
  items: readonly StoredAiItem[],
  idMap: Map<string, string>,
): AiModule[] {
  const itemById = new Map(items.map((item) => [item.id, item]));

  return modules.map((mod) => {
    const subIds = remapIds(mod.sub_item_ids, idMap).filter((id) => itemById.has(id));
    const unresolvedFromItems = subIds.filter((id) => {
      const item = itemById.get(id);
      return item && item.label !== 'confirmed';
    });
    const unresolved = Array.from(
      new Set([
        ...remapIds(mod.unresolved_item_ids, idMap).filter((id) => itemById.has(id)),
        ...unresolvedFromItems,
      ]),
    );

    return {
      ...mod,
      sub_item_ids: subIds,
      unresolved_item_ids: unresolved,
    };
  });
}

export interface PostProcessInput {
  rawOutput: RawAiOutput;
  sources: readonly EvidenceSource[];
  promptVersion: string;
  model: string;
  inputHash: string;
  generatedAt?: string;
}

/**
 * Pure post-processing pipeline (`B-05`):
 * quote verification -> deduplication -> vague-term merge -> contradiction flagging ->
 * missing-decision rules -> module normalization -> question ranking & cap (8).
 */
export function postProcessAnalysis(input: PostProcessInput): StoredAiOutput {
  const verifiedItems = verifyAllQuotes(input.rawOutput.items, input.sources);
  const { items: dedupedItems, idMap } = deduplicateItems(verifiedItems);
  const contradictionChecked = flagContradictions(dedupedItems, input.sources);
  const withMissingDecisions = applyMissingDecisionRules(contradictionChecked);
  const vagueTerms = mergeVagueTerms(input.rawOutput.vague_terms, input.sources);

  const remappedQuestions: RawAiQuestion[] = input.rawOutput.questions.map((q) => ({
    ...q,
    linked_item_ids: remapIds(q.linked_item_ids, idMap),
  }));

  const questions = rankAndCapQuestions(remappedQuestions, withMissingDecisions);
  const modules = normalizeModules(input.rawOutput.modules, withMissingDecisions, idMap);

  const validItemIds = new Set(withMissingDecisions.map((i) => i.id));
  const recommendations: AiRecommendation[] = input.rawOutput.recommendations.map((rec) => ({
    ...rec,
    linked_item_ids: remapIds(rec.linked_item_ids, idMap).filter((id) => validItemIds.has(id)),
  }));

  const stored: StoredAiOutput = {
    schema_version: '1.0',
    items: withMissingDecisions,
    modules,
    vague_terms: vagueTerms,
    questions,
    recommendations,
    meta: {
      prompt_version: input.promptVersion,
      model: input.model,
      generated_at: input.generatedAt ?? new Date().toISOString(),
      input_hash: input.inputHash,
    },
  };

  return storedAiOutputSchema.parse(stored);
}

export interface RunAnalysisPipelineInput {
  requestId: string;
  requestText: string;
  responses?: ReadonlyArray<{ id: string; text: string }>;
  useFakeLlm?: boolean;
  model?: string;
  provider?: LlmProvider;
}

/**
 * End-to-end server-side analysis pipeline:
 * input validation -> LLM extraction (with 1 retry) -> post-processing -> StoredAiOutput.
 */
export async function runAnalysisPipeline(
  input: RunAnalysisPipelineInput,
): Promise<StoredAiOutput> {
  const { text: cleanRequest } = validateRequestInput(input.requestText);

  const sources: EvidenceSource[] = [
    { type: 'request', id: input.requestId, text: cleanRequest },
    ...(input.responses ?? []).map((resp) => ({
      type: 'response' as const,
      id: resp.id,
      text: resp.text,
    })),
  ];

  const answersText = (input.responses ?? [])
    .map((r, idx) => `Answer ${idx + 1}: ${r.text}`)
    .join('\n');

  const inputHash = createHash('sha256')
    .update(`${cleanRequest}\n${answersText}`)
    .digest('hex');

  const extracted = await extractWithLlm({
    requestText: cleanRequest,
    answersText: answersText || undefined,
    useFakeLlm: input.useFakeLlm,
    model: input.model,
    provider: input.provider,
  });

  return postProcessAnalysis({
    rawOutput: extracted.output,
    sources,
    promptVersion: extracted.promptVersion,
    model: extracted.model,
    inputHash,
  });
}
