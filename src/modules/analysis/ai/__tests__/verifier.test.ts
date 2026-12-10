import { describe, expect, it } from 'vitest';
import type { RawAiItem } from '@/shared/schemas/analysis';
import { findQuoteMatch, verifyAllQuotes, verifyItemQuote, type EvidenceSource } from '../verifier';

const REQUEST_ID = '11111111-1111-4111-8111-111111111111';
const RESPONSE_ID = '22222222-2222-4222-8222-222222222222';

const BASE_SOURCES: EvidenceSource[] = [
  {
    type: 'request',
    id: REQUEST_ID,
    text: '  Build a   MODERN\nwebsite   quickly  ',
  },
  {
    type: 'response',
    id: RESPONSE_ID,
    text: 'We need Home, About, and Contact pages.',
  },
];

describe('findQuoteMatch', () => {
  it('matches ignoring case and extra whitespace and returns exact original offsets', () => {
    const source = '  Build a   MODERN\nwebsite   quickly  ';
    const match = findQuoteMatch('modern website', source);

    expect(match.matched).toBe(true);
    expect(match.start).not.toBeNull();
    expect(match.end).not.toBeNull();
    expect(source.slice(match.start!, match.end!)).toBe('MODERN\nwebsite');
  });

  it('returns unmatched for paraphrased quotes', () => {
    const match = findQuoteMatch('contemporary web application', 'Build a modern website quickly');
    expect(match).toEqual({ matched: false, start: null, end: null });
  });
});

describe('verifyItemQuote', () => {
  it('verifies a confirmed item against the request source and preserves confirmed label', () => {
    const item: RawAiItem = {
      id: 'I-001',
      label: 'confirmed',
      kind: 'deliverable',
      title: 'Website',
      description: 'Build a website.',
      quote: 'website',
      why: 'Explicitly requested.',
    };

    const result = verifyItemQuote(item, BASE_SOURCES);
    expect(result.label).toBe('confirmed');
    expect(result.quote_verified).toBe(true);
    expect(result.evidence_source_type).toBe('request');
    expect(result.evidence_source_id).toBe(REQUEST_ID);
    expect(result.downgraded_from).toBeNull();
    expect(result.downgrade_reason).toBeNull();
    expect(BASE_SOURCES[0].text.slice(result.quote_start!, result.quote_end!)).toBe('website');
  });

  it('downgrades a confirmed item with a paraphrased quote to unclear', () => {
    const item: RawAiItem = {
      id: 'I-002',
      label: 'confirmed',
      kind: 'deliverable',
      title: 'Web portal',
      description: 'Build a web portal.',
      quote: 'web portal',
      why: 'Paraphrased.',
    };

    const result = verifyItemQuote(item, BASE_SOURCES);
    expect(result.label).toBe('unclear');
    expect(result.quote_verified).toBe(false);
    expect(result.quote_start).toBeNull();
    expect(result.quote_end).toBeNull();
    expect(result.evidence_source_type).toBeNull();
    expect(result.evidence_source_id).toBeNull();
    expect(result.downgraded_from).toBe('confirmed');
    expect(result.downgrade_reason).toContain('Quote not found');
  });

  it('verifies quotes against client response sources during reanalysis', () => {
    const item: RawAiItem = {
      id: 'I-003',
      label: 'confirmed',
      kind: 'scope',
      title: 'Pages list',
      description: 'Home, About, and Contact pages.',
      quote: 'home, about, and contact pages',
      why: 'Client answered in portal.',
    };

    const result = verifyItemQuote(item, BASE_SOURCES);
    expect(result.label).toBe('confirmed');
    expect(result.quote_verified).toBe(true);
    expect(result.evidence_source_type).toBe('response');
    expect(result.evidence_source_id).toBe(RESPONSE_ID);
    expect(BASE_SOURCES[1].text.slice(result.quote_start!, result.quote_end!)).toBe(
      'Home, About, and Contact pages',
    );
  });

  it('keeps missing items as missing with null quote and quote_verified false', () => {
    const item: RawAiItem = {
      id: 'I-004',
      label: 'missing',
      kind: 'date',
      title: 'Launch deadline',
      description: 'No target date given.',
      quote: null,
      why: 'Not stated.',
      decision_key: 'deadline',
      trigger: 'Website requested without deadline.',
    };

    const result = verifyItemQuote(item, BASE_SOURCES);
    expect(result.label).toBe('missing');
    expect(result.quote).toBeNull();
    expect(result.quote_verified).toBe(false);
    expect(result.downgraded_from).toBeNull();
  });

  it('verifies a batch of items with verifyAllQuotes', () => {
    const items: RawAiItem[] = [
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
        kind: 'feature',
        title: 'Invented login',
        description: 'Customer login.',
        quote: 'customer login',
        why: 'Invented.',
      },
    ];

    const results = verifyAllQuotes(items, BASE_SOURCES);
    expect(results).toHaveLength(2);
    expect(results[0].label).toBe('confirmed');
    expect(results[1].label).toBe('unclear');
    expect(results[1].downgraded_from).toBe('confirmed');
  });
});
