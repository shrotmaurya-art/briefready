import { describe, expect, it } from 'vitest';
import { analysisFixtures } from '../fixtures/registry.analysis';
import { rawAiOutputSchema } from '../schemas/analysis';

describe('analysis contract fixtures', () => {
  it('registers all analysis endpoint and AI JSON fixtures', () => {
    expect(analysisFixtures.length).toBeGreaterThanOrEqual(14);
  });

  for (const entry of analysisFixtures) {
    it(`fixture "${entry.name}" parses against its Zod schema`, () => {
      const result = entry.schema.safeParse(entry.data);
      if (!result.success) {
        throw new Error(
          `${entry.name} failed schema validation:\n${JSON.stringify(result.error.issues, null, 2)}`,
        );
      }
      expect(result.success).toBe(true);
    });
  }
});

describe('AI JSON contract trust invariants', () => {
  const baseRaw = {
    schema_version: '1.0' as const,
    items: [
      {
        id: 'I-001',
        label: 'confirmed' as const,
        kind: 'deliverable' as const,
        title: 'Website',
        description: 'Build a website.',
        quote: 'website',
        why: 'Explicitly requested.',
      },
    ],
    modules: [],
    vague_terms: [],
    questions: [],
    recommendations: [],
  };

  it('rejects confirmed or unclear items without a non-empty quote', () => {
    const confirmedNoQuote = rawAiOutputSchema.safeParse({
      ...baseRaw,
      items: [{ ...baseRaw.items[0], quote: null }],
    });
    expect(confirmedNoQuote.success).toBe(false);

    const unclearBlankQuote = rawAiOutputSchema.safeParse({
      ...baseRaw,
      items: [{ ...baseRaw.items[0], label: 'unclear', quote: '   ' }],
    });
    expect(unclearBlankQuote.success).toBe(false);
  });

  it('rejects missing items that include a quote', () => {
    const missingWithQuote = rawAiOutputSchema.safeParse({
      ...baseRaw,
      items: [{ ...baseRaw.items[0], label: 'missing', quote: 'website' }],
    });
    expect(missingWithQuote.success).toBe(false);
  });

  it('rejects questions linking to unknown item IDs', () => {
    const danglingLink = rawAiOutputSchema.safeParse({
      ...baseRaw,
      questions: [
        {
          id: 'Q-001',
          text: 'How many pages?',
          priority: 'high',
          linked_item_ids: ['I-999'],
          answer_options: [],
        },
      ],
    });
    expect(danglingLink.success).toBe(false);
  });
});
