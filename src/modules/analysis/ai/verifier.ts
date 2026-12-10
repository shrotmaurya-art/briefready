import type { EvidenceSourceType, RawAiItem, StoredAiItem } from '@/shared/schemas/analysis';

export interface EvidenceSource {
  type: EvidenceSourceType;
  id: string;
  text: string;
}

export interface QuoteMatch {
  matched: boolean;
  start: number | null;
  end: number | null;
}

interface NormalizedSource {
  normalizedLower: string;
  origStarts: number[];
  origEnds: number[];
}

function normalizeSourceText(text: string): NormalizedSource {
  const chars: string[] = [];
  const origStarts: number[] = [];
  const origEnds: number[] = [];

  let inWhitespace = true; // trims leading whitespace automatically
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      if (!inWhitespace && chars.length > 0) {
        chars.push(' ');
        origStarts.push(i);
        origEnds.push(i + 1);
      }
      inWhitespace = true;
    } else {
      chars.push(ch.toLowerCase());
      origStarts.push(i);
      origEnds.push(i + 1);
      inWhitespace = false;
    }
  }

  // Trim trailing collapsed space if present
  if (chars.length > 0 && chars[chars.length - 1] === ' ') {
    chars.pop();
    origStarts.pop();
    origEnds.pop();
  }

  return {
    normalizedLower: chars.join(''),
    origStarts,
    origEnds,
  };
}

function normalizeQuote(quote: string): string {
  return quote.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Finds an exact match of `quote` inside `sourceText` ignoring case and extra whitespace.
 * Returns 0-based `[start, end)` character offsets in the original `sourceText`.
 */
export function findQuoteMatch(quote: string, sourceText: string): QuoteMatch {
  const normalizedQuote = normalizeQuote(quote);
  if (!normalizedQuote || !sourceText) {
    return { matched: false, start: null, end: null };
  }

  const { normalizedLower, origStarts, origEnds } = normalizeSourceText(sourceText);
  const idx = normalizedLower.indexOf(normalizedQuote);
  if (idx === -1) {
    return { matched: false, start: null, end: null };
  }

  const start = origStarts[idx];
  const end = origEnds[idx + normalizedQuote.length - 1];
  return { matched: true, start, end };
}

/**
 * Verifies a single extracted AI item against one or more evidence sources (request / responses).
 * Enforces "no quote, no Confirmed": unverified Confirmed items are downgraded to Unclear.
 */
export function verifyItemQuote(
  item: RawAiItem,
  sources: readonly EvidenceSource[],
): StoredAiItem {
  if (item.label === 'missing') {
    return {
      ...item,
      quote: null,
      quote_verified: false,
      quote_start: null,
      quote_end: null,
      evidence_source_type: null,
      evidence_source_id: null,
      trust_source: 'client_said',
      downgraded_from: null,
      downgrade_reason: null,
    };
  }

  const quote = item.quote?.trim() ?? '';
  if (!quote) {
    const wasConfirmed = item.label === 'confirmed';
    return {
      ...item,
      label: 'unclear',
      quote: null,
      quote_verified: false,
      quote_start: null,
      quote_end: null,
      evidence_source_type: null,
      evidence_source_id: null,
      trust_source: 'client_said',
      downgraded_from: wasConfirmed ? 'confirmed' : null,
      downgrade_reason: 'Quote missing; cannot verify against client words.',
    };
  }

  for (const source of sources) {
    const match = findQuoteMatch(quote, source.text);
    if (match.matched && match.start !== null && match.end !== null) {
      return {
        ...item,
        quote: item.quote,
        quote_verified: true,
        quote_start: match.start,
        quote_end: match.end,
        evidence_source_type: source.type,
        evidence_source_id: source.id,
        trust_source: 'client_said',
        downgraded_from: null,
        downgrade_reason: null,
      };
    }
  }

  const wasConfirmed = item.label === 'confirmed';
  return {
    ...item,
    label: 'unclear',
    quote: item.quote,
    quote_verified: false,
    quote_start: null,
    quote_end: null,
    evidence_source_type: null,
    evidence_source_id: null,
    trust_source: 'client_said',
    downgraded_from: wasConfirmed ? 'confirmed' : null,
    downgrade_reason: 'Quote not found in source text.',
  };
}

/**
 * Verifies all items in an extracted AI output against the provided evidence sources.
 */
export function verifyAllQuotes(
  items: readonly RawAiItem[],
  sources: readonly EvidenceSource[],
): StoredAiItem[] {
  return items.map((item) => verifyItemQuote(item, sources));
}
