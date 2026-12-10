import { describe, expect, it } from 'vitest';
import { BUILTIN_VAGUE_TERMS, scanVagueTerms } from '../vague-scanner';

describe('scanVagueTerms', () => {
  it('returns an empty array for empty or whitespace-only input', () => {
    expect(scanVagueTerms('')).toEqual([]);
    expect(scanVagueTerms('   \n\t  ')).toEqual([]);
  });

  it('flags the PDF worked example vague terms with exact quotes and positions', () => {
    const input = 'Build a modern website quickly';
    const findings = scanVagueTerms(input);

    expect(findings.map((f) => f.term)).toEqual(['modern', 'quickly']);
    expect(findings[0]).toMatchObject({
      term: 'modern',
      quote: 'modern',
      source: 'builtin',
      start: 8,
      end: 14,
    });
    expect(input.slice(findings[0].start, findings[0].end)).toBe('modern');
    expect(findings[1]).toMatchObject({
      term: 'quickly',
      quote: 'quickly',
      source: 'builtin',
      start: 23,
      end: 30,
    });
    expect(input.slice(findings[1].start, findings[1].end)).toBe('quickly');
  });

  it('flags every built-in term regardless of uppercase, lowercase, or mixed case', () => {
    for (const { term } of BUILTIN_VAGUE_TERMS) {
      const upper = `We need ${term.toUpperCase()} delivery.`;
      const mixed = `We need ${term.charAt(0).toUpperCase()}${term.slice(1)} delivery.`;

      const upperFindings = scanVagueTerms(upper);
      const mixedFindings = scanVagueTerms(mixed);

      expect(upperFindings.some((f) => f.term === term)).toBe(true);
      expect(mixedFindings.some((f) => f.term === term)).toBe(true);
    }
  });

  it('does not flag built-in terms inside unrelated words', () => {
    const input =
      'Breakfast catering, fastener catalog, simplex calculator, goodness, asaprocky, modernise, cleanest.';
    const findings = scanVagueTerms(input);

    expect(findings).toEqual([]);
  });

  it('flags vague quantities and approximate numbers while preserving original casing', () => {
    const input =
      'We want A Few Pages, some features, several admin views, and around 5 integrations.';
    const findings = scanVagueTerms(input);

    const quotes = findings.map((f) => f.quote);
    expect(quotes).toContain('A Few Pages');
    expect(quotes).toContain('some features');
    expect(quotes).toContain('several admin views');
    expect(quotes).toContain('around 5 integrations');
    for (const f of findings) {
      expect(input.slice(f.start, f.end)).toBe(f.quote);
      expect(f.source).toBe('builtin');
      expect(f.reason.length).toBeGreaterThan(0);
    }
  });

  it('resolves overlapping matches without duplicate spans (e.g. etc. vs etc)', () => {
    const input = 'Include login, cart, etc. and a few simple pages.';
    const findings = scanVagueTerms(input);

    const etcMatches = findings.filter((f) => f.quote.toLowerCase().startsWith('etc'));
    expect(etcMatches).toHaveLength(1);
    expect(etcMatches[0].quote).toBe('etc.');

    // "a few simple pages" should not produce overlapping duplicate spans
    for (let i = 1; i < findings.length; i++) {
      expect(findings[i].start).toBeGreaterThanOrEqual(findings[i - 1].end);
    }
  });
});
