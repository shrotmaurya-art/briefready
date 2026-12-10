import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { rawAiOutputSchema } from '@/shared/schemas/analysis';
import { ANALYSIS_SAMPLES } from '../../samples/sample-requests';
import { runFakeLlm } from '../fake-llm';
import { AiPipelineError, extractWithLlm, type LlmProvider } from '../llm-client';
import { PROMPT_VERSION } from '../prompts/extract-v1';

describe('Fake LLM & saved samples', () => {
  it('validates every saved sample against rawAiOutputSchema', () => {
    expect(ANALYSIS_SAMPLES.length).toBeGreaterThanOrEqual(3);
    for (const sample of ANALYSIS_SAMPLES) {
      const parsed = rawAiOutputSchema.safeParse(sample.output);
      expect(parsed.success).toBe(true);
    }
  });

  it('returns matching sample output in fake mode regardless of extra whitespace/casing', async () => {
    const result = await extractWithLlm({
      requestText: '  BUILD a   modern website QUICKLY  ',
      useFakeLlm: true,
    });

    expect(result.model).toBe('fake-llm');
    expect(result.promptVersion).toBe(PROMPT_VERSION);
    expect(result.output.items[0].quote).toBe('website');
  });

  it('returns a schema-valid generic fallback for unknown inputs in fake mode', () => {
    const output = runFakeLlm('Something completely new that is not in samples');
    const parsed = rawAiOutputSchema.safeParse(output);
    expect(parsed.success).toBe(true);
    expect(output.items.every((item) => item.label === 'missing')).toBe(true);
  });
});

describe('extractWithLlm retry and error handling', () => {
  it('retries once when first output is invalid JSON and succeeds on valid retry', async () => {
    const validJson = JSON.stringify(ANALYSIS_SAMPLES[0].output);
    const provider = vi
      .fn<LlmProvider>()
      .mockResolvedValueOnce('not valid json {{{')
      .mockResolvedValueOnce(`\`\`\`json\n${validJson}\n\`\`\``);

    const result = await extractWithLlm({
      requestText: 'Build a modern website quickly',
      useFakeLlm: false,
      model: 'claude-test-model',
      provider,
    });

    expect(provider).toHaveBeenCalledTimes(2);
    expect(result.model).toBe('claude-test-model');
    expect(result.output.items).toHaveLength(ANALYSIS_SAMPLES[0].output.items.length);
  });

  it('throws AI_INVALID_OUTPUT after one retry when both outputs fail schema validation', async () => {
    const invalidSchemaJson = JSON.stringify({
      schema_version: '1.0',
      items: [
        {
          id: 'I-001',
          label: 'confirmed',
          kind: 'deliverable',
          title: 'Website',
          description: 'Website',
          quote: null, // Invalid: confirmed without quote
          why: 'Test',
        },
      ],
      modules: [],
      vague_terms: [],
      questions: [],
      recommendations: [],
    });

    const provider = vi.fn<LlmProvider>().mockResolvedValue(invalidSchemaJson);

    await expect(
      extractWithLlm({
        requestText: 'Build a modern website quickly',
        useFakeLlm: false,
        provider,
      }),
    ).rejects.toMatchObject({
      name: 'AiPipelineError',
      code: 'AI_INVALID_OUTPUT',
    } satisfies Partial<AiPipelineError>);

    expect(provider).toHaveBeenCalledTimes(2);
  });

  it('throws AI_UNAVAILABLE when provider rejects', async () => {
    const provider = vi.fn<LlmProvider>().mockRejectedValue(new Error('Network timeout'));

    await expect(
      extractWithLlm({
        requestText: 'Build a modern website quickly',
        useFakeLlm: false,
        provider,
      }),
    ).rejects.toMatchObject({
      name: 'AiPipelineError',
      code: 'AI_UNAVAILABLE',
    } satisfies Partial<AiPipelineError>);

    expect(provider).toHaveBeenCalledTimes(1);
  });
});
