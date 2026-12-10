import type { RequirementKind, StoredAiItem } from '@/shared/schemas/analysis';

interface MissingDecisionRule {
  decision_key: string;
  kind: RequirementKind;
  title: string;
  description: string;
  trigger: string;
  defaultQuestion: string;
  priority: 'high' | 'medium' | 'low';
  coveredByKinds: readonly RequirementKind[];
  coveredByKeywords: readonly string[];
}

export const CORE_MISSING_DECISIONS: readonly MissingDecisionRule[] = [
  {
    decision_key: 'pages',
    kind: 'scope',
    title: 'Number and type of pages',
    description: 'The request does not specify which pages or screens are needed.',
    trigger: 'Deliverable requested without naming pages or screens.',
    defaultQuestion: 'Which pages or screens do you need?',
    priority: 'high',
    coveredByKinds: ['scope'],
    coveredByKeywords: ['page', 'pages', 'screen', 'screens', 'view', 'views'],
  },
  {
    decision_key: 'features',
    kind: 'feature',
    title: 'What the product must do',
    description: 'No specific features or user actions were stated.',
    trigger: 'Project requested without naming concrete features.',
    defaultQuestion: 'What should visitors or users be able to do?',
    priority: 'high',
    coveredByKinds: ['feature'],
    coveredByKeywords: ['feature', 'cart', 'login', 'account', 'payment', 'booking', 'search', 'form'],
  },
  {
    decision_key: 'content_responsibility',
    kind: 'content',
    title: 'Who provides text, images, and logo',
    description: 'Content and asset responsibility is not stated.',
    trigger: 'Content responsibility was not specified.',
    defaultQuestion: 'Who will provide the text, photos, and logo?',
    priority: 'medium',
    coveredByKinds: ['content', 'responsibility'],
    coveredByKeywords: ['copy', 'text', 'image', 'images', 'photo', 'photos', 'logo', 'content'],
  },
  {
    decision_key: 'deadline',
    kind: 'date',
    title: 'Target timeline or launch date',
    description: 'No target launch date or timeline was stated.',
    trigger: 'No timeline or deadline provided.',
    defaultQuestion: 'Is there a specific date by which you need this ready?',
    priority: 'high',
    coveredByKinds: ['date'],
    coveredByKeywords: ['deadline', 'timeline', 'date', 'launch', 'quickly', 'asap', 'soon', 'week', 'month'],
  },
  {
    decision_key: 'definition_of_done',
    kind: 'other',
    title: 'Definition of done',
    description: 'No acceptance criteria or finish condition was stated.',
    trigger: 'Every project needs a clear finish condition.',
    defaultQuestion: 'How will we know the project is finished and ready to launch?',
    priority: 'medium',
    coveredByKinds: [],
    coveredByKeywords: ['definition of done', 'acceptance', 'criteria', 'sign-off', 'finished'],
  },
];

function isDecisionCovered(rule: MissingDecisionRule, items: readonly StoredAiItem[]): boolean {
  return items.some((item) => {
    if (item.decision_key === rule.decision_key) return true;
    // Skip Missing when an Unclear or Confirmed item already covers that decision
    // (e.g., "quickly" is Unclear with kind "date", so no separate Missing deadline item).
    if (item.label !== 'missing' && rule.coveredByKinds.includes(item.kind)) {
      return true;
    }
    const haystack = `${item.title} ${item.description} ${item.quote ?? ''}`.toLowerCase();
    return rule.coveredByKeywords.some((kw) => haystack.includes(kw));
  });
}

function nextItemId(items: readonly StoredAiItem[]): string {
  let max = 0;
  for (const item of items) {
    const match = item.id.match(/^I-(\d+)$/);
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return `I-${String(max + 1).padStart(3, '0')}`;
}

/**
 * Applies deterministic missing-decision rules to verified items.
 * Never adds a Missing item when an existing Confirmed or Unclear item already covers that decision.
 */
export function applyMissingDecisionRules(items: readonly StoredAiItem[]): StoredAiItem[] {
  const result = [...items];

  for (const rule of CORE_MISSING_DECISIONS) {
    if (isDecisionCovered(rule, result)) {
      continue;
    }

    result.push({
      id: nextItemId(result),
      label: 'missing',
      kind: rule.kind,
      title: rule.title,
      description: rule.description,
      quote: null,
      why: 'Not stated in the client request.',
      decision_key: rule.decision_key,
      trigger: rule.trigger,
      module_key: null,
      quote_verified: false,
      quote_start: null,
      quote_end: null,
      evidence_source_type: null,
      evidence_source_id: null,
      trust_source: 'client_said',
      downgraded_from: null,
      downgrade_reason: null,
    });
  }

  return result;
}
