export interface VagueTermFinding {
  term: string;
  quote: string;
  reason: string;
  source: 'builtin';
  start: number;
  end: number;
}

interface VagueTermRule {
  term: string;
  reason: string;
}

interface VagueQuantityRule {
  label: string;
  pattern: RegExp;
  reason: string;
}

export const BUILTIN_VAGUE_TERMS: readonly VagueTermRule[] = [
  // Design & quality terms
  { term: 'modern', reason: 'Subjective design term; needs visual references or specific style criteria.' },
  { term: 'simple', reason: 'Unclear scope; does not specify which features or flows are included or excluded.' },
  { term: 'clean', reason: 'Subjective design term; needs layout or style examples.' },
  { term: 'nice', reason: 'Subjective quality term; needs concrete acceptance criteria.' },
  { term: 'good', reason: 'Subjective quality term; needs measurable criteria.' },
  { term: 'better', reason: 'Relative comparison without a stated baseline or target.' },
  { term: 'best', reason: 'Subjective superlative; needs concrete criteria.' },
  { term: 'professional', reason: 'Subjective appearance or tone; needs examples or brand guidelines.' },
  { term: 'user-friendly', reason: 'Subjective usability goal; needs specific UX requirements.' },
  { term: 'intuitive', reason: 'Subjective usability goal; needs specific user flow expectations.' },
  { term: 'easy to use', reason: 'Subjective usability goal; needs concrete UX criteria.' },
  { term: 'sleek', reason: 'Subjective design term; needs visual references.' },
  { term: 'minimal', reason: 'Unclear design or scope boundary; needs clarification.' },
  { term: 'minimalist', reason: 'Subjective design term; needs visual references.' },
  { term: 'attractive', reason: 'Subjective design term; needs visual references.' },
  { term: 'polished', reason: 'Subjective quality term; needs concrete definition of done.' },
  { term: 'high-quality', reason: 'Subjective quality term; needs measurable standards.' },
  { term: 'high quality', reason: 'Subjective quality term; needs measurable standards.' },
  { term: 'seamless', reason: 'Unclear integration or UX expectation; needs specific flow details.' },
  { term: 'state-of-the-art', reason: 'Subjective quality claim; needs concrete technical requirements.' },

  // Speed & timeline terms
  { term: 'fast', reason: 'Vague performance or timeline expectation; needs a target metric or date.' },
  { term: 'quickly', reason: 'Vague timeline; needs a specific deadline or milestone date.' },
  { term: 'asap', reason: 'Urgent but unscheduled; needs a concrete target date.' },
  { term: 'soon', reason: 'Vague timeline; needs a specific target date.' },
  { term: 'urgent', reason: 'Indicates priority without a specific deadline.' },
  { term: 'urgently', reason: 'Indicates priority without a specific deadline.' },
  { term: 'promptly', reason: 'Vague timeline; needs a specific deadline.' },
  { term: 'right away', reason: 'Vague timeline; needs a specific target date.' },
  { term: 'in a timely manner', reason: 'Vague timeline; needs a specific target date.' },

  // Technical buzzwords without specifics
  { term: 'secure', reason: 'Unclear security requirements; needs specific auth, compliance, or data rules.' },
  { term: 'scalable', reason: 'Unclear scale target; needs expected user or traffic numbers.' },
  { term: 'flexible', reason: 'Unclear configurability; needs specific use cases.' },
  { term: 'robust', reason: 'Vague reliability expectation; needs concrete error-handling or uptime goals.' },
  { term: 'lightweight', reason: 'Vague performance or scope constraint; needs measurable limits.' },
  { term: 'optimized', reason: 'Unclear optimization target; needs specific metrics.' },
  { term: 'optimised', reason: 'Unclear optimization target; needs specific metrics.' },
  { term: 'reliable', reason: 'Vague reliability expectation; needs concrete uptime or SLA targets.' },
  { term: 'efficient', reason: 'Vague performance expectation; needs measurable criteria.' },

  // Hedging & uncertain phrasing
  { term: 'would be nice', reason: 'Hedged phrasing; unclear whether this is required or optional.' },
  { term: 'nice to have', reason: 'Hedged phrasing; unclear whether this is in scope for launch.' },
  { term: 'if possible', reason: 'Conditional phrasing; needs a firm yes/no decision.' },
  { term: 'ideally', reason: 'Hedged phrasing; unclear whether this is required.' },
  { term: 'maybe', reason: 'Uncertain phrasing; needs confirmation before scoping.' },
  { term: 'probably', reason: 'Uncertain phrasing; needs confirmation before scoping.' },
  { term: 'possibly', reason: 'Uncertain phrasing; needs confirmation before scoping.' },
  { term: 'something like', reason: 'Approximate reference; needs exact requirements.' },
  { term: 'sort of', reason: 'Approximate phrasing; needs exact requirements.' },
  { term: 'kind of', reason: 'Approximate phrasing; needs exact requirements.' },

  // Open-ended list endings
  { term: 'and more', reason: 'Open-ended scope; unstated items must be listed explicitly.' },
  { term: 'and so on', reason: 'Open-ended scope; unstated items must be listed explicitly.' },
  { term: 'etc.', reason: 'Open-ended scope; unstated items must be listed explicitly.' },
  { term: 'etc', reason: 'Open-ended scope; unstated items must be listed explicitly.' },
];

const VAGUE_QUANTITY_RULES: readonly VagueQuantityRule[] = [
  {
    label: 'vague quantity',
    pattern: /(?<![a-z0-9])(a\s+few(?:\s+[a-z0-9-]+){0,2}|a\s+couple\s+of(?:\s+[a-z0-9-]+){0,2}|several(?:\s+[a-z0-9-]+){1,2}|various(?:\s+[a-z0-9-]+){1,2}|multiple(?:\s+[a-z0-9-]+){1,2}|many(?:\s+[a-z0-9-]+){1,2}|a\s+lot\s+of(?:\s+[a-z0-9-]+){1,2}|a\s+bunch\s+of(?:\s+[a-z0-9-]+){1,2}|some(?:\s+(?:more|other|extra|basic|simple))?(?:\s+[a-z0-9-]+){1,2})(?![a-z0-9])/gi,
    reason: 'Vague quantity; needs an exact count or list of items.',
  },
  {
    label: 'approximate number',
    pattern: /(?<![a-z0-9])((?:around|roughly|approximately|about)\s+\d+(?:\s+[a-z0-9-]+){0,2})(?![a-z0-9])/gi,
    reason: 'Approximate number; needs a confirmed count or range.',
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildTermRegex(term: string): RegExp {
  // Match whole terms using ASCII alphanumeric boundaries so terms like "fast"
  // do not match inside "breakfast" and "etc." still matches trailing punctuation.
  const escaped = escapeRegex(term).replace(/\\\s+/g, '\\s+');
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'gi');
}

function overlaps(a: VagueTermFinding, b: VagueTermFinding): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Pure local scanner for built-in vague terms, hedging phrases, and vague quantities.
 * Returns findings ordered by their start offset in the source text with exact-case quotes.
 */
export function scanVagueTerms(text: string): VagueTermFinding[] {
  if (!text || !text.trim()) {
    return [];
  }

  const rawFindings: VagueTermFinding[] = [];

  for (const rule of BUILTIN_VAGUE_TERMS) {
    const regex = buildTermRegex(rule.term);
    for (const match of text.matchAll(regex)) {
      const start = match.index;
      if (start === undefined) continue;
      const quote = match[0];
      rawFindings.push({
        term: rule.term,
        quote,
        reason: rule.reason,
        source: 'builtin',
        start,
        end: start + quote.length,
      });
    }
  }

  for (const rule of VAGUE_QUANTITY_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    for (const match of text.matchAll(regex)) {
      const start = match.index;
      if (start === undefined) continue;
      const quote = match[0];
      rawFindings.push({
        term: quote.toLowerCase(),
        quote,
        reason: rule.reason,
        source: 'builtin',
        start,
        end: start + quote.length,
      });
    }
  }

  // Prefer longer spans first when resolving overlaps, then earlier start offsets.
  rawFindings.sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const deduped: VagueTermFinding[] = [];
  for (const finding of rawFindings) {
    if (!deduped.some((existing) => overlaps(existing, finding))) {
      deduped.push(finding);
    }
  }

  return deduped.sort((a, b) => a.start - b.start);
}
