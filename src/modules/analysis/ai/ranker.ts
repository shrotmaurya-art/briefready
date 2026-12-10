import type { Priority, RawAiQuestion, StoredAiItem } from '@/shared/schemas/analysis';
import { CORE_MISSING_DECISIONS } from './decisions';

export const MAX_QUESTIONS_PER_ROUND = 8;

const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

function nextQuestionId(questions: readonly RawAiQuestion[]): string {
  let max = 0;
  for (const q of questions) {
    const match = q.id.match(/^Q-(\d+)$/);
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return `Q-${String(max + 1).padStart(3, '0')}`;
}

/**
 * Cleans, supplements, ranks, and caps client questions at MAX_QUESTIONS_PER_ROUND (8).
 * Guarantees every remaining question links to at least one existing item ID.
 */
export function rankAndCapQuestions(
  rawQuestions: readonly RawAiQuestion[],
  items: readonly StoredAiItem[],
  maxQuestions = MAX_QUESTIONS_PER_ROUND,
): RawAiQuestion[] {
  const itemById = new Map(items.map((item) => [item.id, item]));

  // 1. Keep only valid item links; drop questions with no remaining valid links.
  const cleaned: RawAiQuestion[] = [];
  const coveredItemIds = new Set<string>();

  for (const q of rawQuestions) {
    const validLinks = Array.from(new Set(q.linked_item_ids)).filter((id) => itemById.has(id));
    if (validLinks.length === 0) continue;

    for (const id of validLinks) {
      coveredItemIds.add(id);
    }

    cleaned.push({
      ...q,
      linked_item_ids: validLinks,
      answer_options: q.answer_options.slice(0, 4),
    });
  }

  // 2. Ensure uncovered missing or unclear items get a plain-language fallback question.
  for (const item of items) {
    if (item.label === 'confirmed' || coveredItemIds.has(item.id)) {
      continue;
    }

    const decisionRule = item.decision_key
      ? CORE_MISSING_DECISIONS.find((r) => r.decision_key === item.decision_key)
      : undefined;

    const text =
      decisionRule?.defaultQuestion ??
      (item.quote
        ? `You mentioned "${item.quote}". Could you clarify what you need for ${item.title.toLowerCase()}?`
        : `Could you clarify your requirements for ${item.title.toLowerCase()}?`);

    const priority: Priority =
      decisionRule?.priority ?? (item.label === 'missing' ? 'high' : 'medium');

    cleaned.push({
      id: nextQuestionId(cleaned),
      text,
      priority,
      linked_item_ids: [item.id],
      answer_options: [],
    });
    coveredItemIds.add(item.id);
  }

  // 3. Deduplicate questions with identical normalized text.
  const seenText = new Set<string>();
  const unique: RawAiQuestion[] = [];
  for (const q of cleaned) {
    const key = q.text.trim().toLowerCase();
    if (seenText.has(key)) continue;
    seenText.add(key);
    unique.push(q);
  }

  // 4. Rank: priority (high > medium > low), then questions covering missing items first.
  unique.sort((a, b) => {
    const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (pDiff !== 0) return pDiff;

    const aHasMissing = a.linked_item_ids.some((id) => itemById.get(id)?.label === 'missing') ? 1 : 0;
    const bHasMissing = b.linked_item_ids.some((id) => itemById.get(id)?.label === 'missing') ? 1 : 0;
    return bHasMissing - aHasMissing;
  });

  return unique.slice(0, maxQuestions);
}
