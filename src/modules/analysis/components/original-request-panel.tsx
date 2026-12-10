'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { RequirementDto } from '@/shared/schemas/analysis';

interface HighlightSegment {
  text: string;
  itemKey: string | null;
}

function buildSegments(
  sourceText: string,
  requirements: readonly RequirementDto[],
): HighlightSegment[] {
  const spans = requirements
    .filter(
      (req): req is RequirementDto & { quote_start: number; quote_end: number } =>
        req.quote_verified &&
        req.evidence_source_type === 'request' &&
        req.quote_start !== null &&
        req.quote_end !== null &&
        req.quote_start >= 0 &&
        req.quote_end <= sourceText.length &&
        req.quote_start < req.quote_end,
    )
    .sort((a, b) => a.quote_start - b.quote_start);

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const span of spans) {
    if (span.quote_start < cursor) {
      continue; // skip overlapping span
    }
    if (span.quote_start > cursor) {
      segments.push({ text: sourceText.slice(cursor, span.quote_start), itemKey: null });
    }
    segments.push({
      text: sourceText.slice(span.quote_start, span.quote_end),
      itemKey: span.item_key,
    });
    cursor = span.quote_end;
  }

  if (cursor < sourceText.length) {
    segments.push({ text: sourceText.slice(cursor), itemKey: null });
  }

  return segments;
}

export function OriginalRequestPanel({
  text,
  requirements,
  activeItemKey,
  onSelectItem,
}: {
  text: string;
  requirements: readonly RequirementDto[];
  activeItemKey: string | null;
  onSelectItem: (itemKey: string) => void;
}) {
  const segments = buildSegments(text, requirements);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Original Request (Read-only)</CardTitle>
      </CardHeader>
      <CardContent>
        {text.trim().length === 0 ? (
          <p className="text-sm text-muted-foreground">No original request saved yet.</p>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {segments.map((seg, idx) =>
              seg.itemKey ? (
                <button
                  key={`${seg.itemKey}-${idx}`}
                  type="button"
                  onClick={() => onSelectItem(seg.itemKey!)}
                  className={`rounded px-1 py-0.5 text-left underline decoration-dotted underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    activeItemKey === seg.itemKey
                      ? 'bg-amber-200 font-medium text-amber-950'
                      : 'bg-amber-100/80 hover:bg-amber-200/80'
                  }`}
                  title={`Jump to item ${seg.itemKey}`}
                >
                  {seg.text}
                </button>
              ) : (
                <span key={idx}>{seg.text}</span>
              ),
            )}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
