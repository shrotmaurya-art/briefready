export const DEFAULT_MAX_REQUEST_WORDS = 1500;

export class InputValidationError extends Error {
  readonly code: 'VALIDATION_FAILED' | 'REQUEST_TOO_LONG';

  constructor(code: 'VALIDATION_FAILED' | 'REQUEST_TOO_LONG', message: string) {
    super(message);
    this.name = 'InputValidationError';
    this.code = code;
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Validates and normalizes raw client request text before saving or sending to the LLM.
 * Rejects empty input, non-letter gibberish, and requests exceeding MAX_REQUEST_WORDS.
 */
export function validateRequestInput(
  rawText: string,
  maxWords = Number(process.env.MAX_REQUEST_WORDS ?? DEFAULT_MAX_REQUEST_WORDS),
): { text: string; wordCount: number } {
  const text = rawText.trim();
  if (!text) {
    throw new InputValidationError(
      'VALIDATION_FAILED',
      'Request text cannot be empty.',
    );
  }

  if (!/[a-zA-Z]{2,}/.test(text)) {
    throw new InputValidationError(
      'VALIDATION_FAILED',
      'Please enter a readable project request in plain text.',
    );
  }

  const wordCount = countWords(text);
  if (wordCount > maxWords) {
    throw new InputValidationError(
      'REQUEST_TOO_LONG',
      `Request is ${wordCount} words, which exceeds the ${maxWords}-word limit.`,
    );
  }

  return { text, wordCount };
}
