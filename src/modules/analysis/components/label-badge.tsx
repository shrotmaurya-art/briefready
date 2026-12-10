'use client';

import { Badge } from '@/components/ui/badge';
import type { RequirementLabel, TrustSource } from '@/shared/schemas/analysis';

const LABEL_CONFIG: Record<
  RequirementLabel,
  { text: string; className: string }
> = {
  confirmed: {
    text: 'Confirmed',
    className: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  },
  unclear: {
    text: 'Unclear',
    className: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  missing: {
    text: 'Missing',
    className: 'border-rose-300 bg-rose-50 text-rose-900',
  },
};

export function LabelBadge({ label }: { label: RequirementLabel }) {
  const config = LABEL_CONFIG[label];
  return (
    <Badge variant="outline" className={config.className}>
      {config.text}
    </Badge>
  );
}

export function TrustBadge({
  trustSource,
  quoteVerified,
  label,
}: {
  trustSource: TrustSource;
  quoteVerified: boolean;
  label: RequirementLabel;
}) {
  if (trustSource === 'added_by_you') {
    return (
      <Badge variant="secondary">
        Added by you
      </Badge>
    );
  }

  if (label !== 'missing' && !quoteVerified) {
    return (
      <Badge variant="outline" className="border-amber-400 bg-amber-50 text-amber-900">
        Quote not verified
      </Badge>
    );
  }

  if (quoteVerified) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Client said
      </Badge>
    );
  }

  return null;
}
