import { describe, expect, it } from 'vitest';
import {
  fetchLatestAnalysis,
  fetchOriginalRequest,
  runProjectAnalysis,
  SAMPLE_REQUEST_PRESETS,
} from '../analysis-client';

const PROJECT_ID = '33333333-3333-4333-8333-333333333333';

describe('analysis-client (mock mode)', () => {
  it('returns fixture original request and analysis in mock mode', async () => {
    const original = await fetchOriginalRequest(PROJECT_ID, { mock: true });
    expect(original.project_id).toBe(PROJECT_ID);
    expect(original.text).toBe('Build a modern website quickly');

    const analysis = await fetchLatestAnalysis(PROJECT_ID, { mock: true });
    expect(analysis).not.toBeNull();
    expect(analysis?.project_id).toBe(PROJECT_ID);
    expect(analysis?.requirements.length).toBeGreaterThan(0);
  });

  it('validates request payload and returns analysis fixture on runProjectAnalysis', async () => {
    await expect(
      runProjectAnalysis(
        PROJECT_ID,
        { trigger: 'initial', request_text: '   ', idempotency_key: 'k-1' },
        { mock: true },
      ),
    ).rejects.toThrow();

    const result = await runProjectAnalysis(
      PROJECT_ID,
      {
        trigger: 'initial',
        request_text: SAMPLE_REQUEST_PRESETS[0].text,
        idempotency_key: 'k-2',
      },
      { mock: true },
    );
    expect(result.status).toBe('succeeded');
    expect(result.questions.length).toBeGreaterThan(0);
  });

  it('provides non-empty sample request presets', () => {
    expect(SAMPLE_REQUEST_PRESETS.length).toBeGreaterThanOrEqual(3);
    for (const preset of SAMPLE_REQUEST_PRESETS) {
      expect(preset.text.trim().length).toBeGreaterThan(0);
    }
  });
});
