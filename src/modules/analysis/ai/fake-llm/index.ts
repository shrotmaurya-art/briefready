import type { RawAiOutput } from '@/shared/schemas/analysis';
import { ANALYSIS_SAMPLES } from '../../samples/sample-requests';

function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Deterministic fake LLM used in tests, offline development, and demo fallback.
 * Matches saved samples by normalized input text and falls back to a safe,
 * schema-valid extraction that never invents quotes.
 */
export function runFakeLlm(requestText: string): RawAiOutput {
  const normalizedInput = normalize(requestText);

  const exactSample = ANALYSIS_SAMPLES.find(
    (sample) => normalize(sample.requestText) === normalizedInput,
  );
  if (exactSample) {
    return structuredClone(exactSample.output);
  }

  // Safe generic fallback: never invent a quote; mark scope decisions as Missing.
  return {
    schema_version: '1.0',
    items: [
      {
        id: 'I-001',
        label: 'missing',
        kind: 'deliverable',
        title: 'Primary deliverable and scope',
        description: 'Deliverable boundaries need confirmation against the client request.',
        quote: null,
        why: 'Requires explicit confirmation of deliverables.',
        decision_key: 'deliverables',
        trigger: 'Request submitted without an exact deliverable breakdown.',
        module_key: null,
      },
      {
        id: 'I-002',
        label: 'missing',
        kind: 'date',
        title: 'Target timeline',
        description: 'No confirmed delivery date was found.',
        quote: null,
        why: 'Timeline not confirmed.',
        decision_key: 'deadline',
        trigger: 'Every project needs a target launch date.',
        module_key: null,
      },
    ],
    modules: [],
    vague_terms: [],
    questions: [
      {
        id: 'Q-001',
        text: 'What are the main deliverables and features you need in this first version?',
        priority: 'high',
        linked_item_ids: ['I-001'],
        answer_options: [],
      },
      {
        id: 'Q-002',
        text: 'What target date are you aiming to launch by?',
        priority: 'high',
        linked_item_ids: ['I-002'],
        answer_options: [],
      },
    ],
    recommendations: [],
  };
}
