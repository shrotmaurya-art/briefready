import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { storedAiOutputSchema, type RawAiOutput } from '@/shared/schemas/analysis';
import { InputValidationError, validateRequestInput } from '../input-check';
import { postProcessAnalysis, runAnalysisPipeline } from '../pipeline';
import type { EvidenceSource } from '../verifier';

const REQUEST_ID = '11111111-1111-4111-8111-111111111111';

describe('validateRequestInput', () => {
  it('rejects empty input, gibberish, and over-limit requests', () => {
    expect(() => validateRequestInput('   ')).toThrow(InputValidationError);
    expect(() => validateRequestInput('12345 !!!')).toThrow(InputValidationError);
    const tooLong = Array.from({ length: 1501 }, () => 'word').join(' ');
    expect(() => validateRequestInput(tooLong)).toThrow(/exceeds the 1500-word limit/);
  });
});

describe('runAnalysisPipeline (PDF worked example & post-processing)', () => {
  it('reproduces the PDF worked example "Build a modern website quickly"', async () => {
    const result = await runAnalysisPipeline({
      requestId: REQUEST_ID,
      requestText: 'Build a modern website quickly',
      useFakeLlm: true,
    });

    expect(storedAiOutputSchema.safeParse(result).success).toBe(true);

    const confirmed = result.items.filter((i) => i.label === 'confirmed');
    const unclear = result.items.filter((i) => i.label === 'unclear');
    const missing = result.items.filter((i) => i.label === 'missing');

    expect(confirmed.map((i) => i.quote)).toEqual(['website']);
    expect(confirmed[0].quote_verified).toBe(true);

    expect(unclear.map((i) => i.quote)).toEqual(['modern', 'quickly']);

    // "quickly" covers deadline, so no duplicate Missing deadline item should exist
    const decisionKeys = missing.map((i) => i.decision_key);
    expect(decisionKeys).toEqual(
      expect.arrayContaining(['pages', 'features', 'content_responsibility', 'definition_of_done']),
    );
    expect(decisionKeys).not.toContain('deadline');

    // Built-in vague terms flagged
    expect(result.vague_terms.map((v) => v.term)).toEqual(['modern', 'quickly']);
    expect(result.vague_terms.every((v) => v.source === 'builtin')).toBe(true);

    // Questions <= 8 and every question linked to an existing item
    expect(result.questions.length).toBeLessThanOrEqual(8);
    const itemIds = new Set(result.items.map((i) => i.id));
    for (const q of result.questions) {
      expect(q.linked_item_ids.length).toBeGreaterThan(0);
      for (const id of q.linked_item_ids) {
        expect(itemIds.has(id)).toBe(true);
      }
    }
  });

  it('deduplicates items, skips covered Missing rules, and caps questions at 8', () => {
    const rawOutput: RawAiOutput = {
      schema_version: '1.0',
      items: [
        {
          id: 'I-001',
          label: 'confirmed',
          kind: 'deliverable',
          title: 'Website',
          description: 'Build a website.',
          quote: 'website',
          why: 'Explicit.',
        },
        {
          id: 'I-002',
          label: 'confirmed',
          kind: 'deliverable',
          title: 'Website duplicate',
          description: 'Duplicate deliverable item.',
          quote: 'website',
          why: 'Duplicate.',
        },
        ...Array.from({ length: 10 }, (_, idx) => ({
          id: `I-${String(idx + 3).padStart(3, '0')}`,
          label: 'missing' as const,
          kind: 'scope' as const,
          title: `Missing decision ${idx + 1}`,
          description: `Decision ${idx + 1} is not specified.`,
          quote: null,
          why: 'Not stated.',
          decision_key: `custom_decision_${idx + 1}`,
          trigger: 'Triggered by request.',
        })),
      ],
      modules: [],
      vague_terms: [],
      questions: [
        {
          id: 'Q-001',
          text: 'Duplicate link question?',
          priority: 'low',
          linked_item_ids: ['I-002'], // Points to deduplicated I-002 -> remapped to I-001
          answer_options: [],
        },
      ],
      recommendations: [],
    };

    const sources: EvidenceSource[] = [
      { type: 'request', id: REQUEST_ID, text: 'Build a website.' },
    ];

    const stored = postProcessAnalysis({
      rawOutput,
      sources,
      promptVersion: 'v1',
      model: 'test-model',
      inputHash: 'abc123',
    });

    // Duplicate I-002 was merged into I-001
    expect(stored.items.filter((i) => i.quote === 'website')).toHaveLength(1);
    // Capped at 8 questions, high priority first
    expect(stored.questions).toHaveLength(8);
    expect(stored.questions[0].priority).toBe('high');
    // Every question links to an existing item ID
    const itemIds = new Set(stored.items.map((i) => i.id));
    for (const q of stored.questions) {
      for (const id of q.linked_item_ids) {
        expect(itemIds.has(id)).toBe(true);
      }
    }
  });

  it('flags contradictory scope items as unclear even if AI marked them confirmed', () => {
    const rawOutput: RawAiOutput = {
      schema_version: '1.0',
      items: [
        {
          id: 'I-001',
          label: 'confirmed',
          kind: 'scope',
          title: 'Single page',
          description: 'One simple page.',
          quote: 'one simple page',
          why: 'Stated in request.',
        },
        {
          id: 'I-002',
          label: 'confirmed',
          kind: 'scope',
          title: 'Marketplace',
          description: 'Full multi-vendor marketplace.',
          quote: 'full multi-vendor marketplace',
          why: 'Stated in request.',
        },
      ],
      modules: [],
      vague_terms: [],
      questions: [],
      recommendations: [],
    };

    const stored = postProcessAnalysis({
      rawOutput,
      sources: [
        {
          type: 'request',
          id: REQUEST_ID,
          text: 'Build one simple page with a full multi-vendor marketplace.',
        },
      ],
      promptVersion: 'v1',
      model: 'test-model',
      inputHash: 'hash',
    });

    expect(stored.items[0].label).toBe('unclear');
    expect(stored.items[0].downgraded_from).toBe('confirmed');
    expect(stored.items[1].label).toBe('unclear');
    expect(stored.items[1].downgraded_from).toBe('confirmed');
  });
});
