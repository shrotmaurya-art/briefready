import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { rawAiOutputSchema, type RawAiOutput } from '@/shared/schemas/analysis';
import { runFakeLlm } from './fake-llm';
import { buildExtractionPromptV1, PROMPT_VERSION, SYSTEM_PROMPT_V1 } from './prompts/extract-v1';

export const DEFAULT_ANTHROPIC_MODEL = 'claude-sonnet-4-20250514';

export type AiPipelineErrorCode = 'AI_INVALID_OUTPUT' | 'AI_UNAVAILABLE';

export class AiPipelineError extends Error {
  readonly code: AiPipelineErrorCode;
  readonly details?: unknown;

  constructor(code: AiPipelineErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'AiPipelineError';
    this.code = code;
    this.details = details;
  }
}

export interface LlmMessageTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type LlmProvider = (params: {
  model: string;
  system: string;
  messages: LlmMessageTurn[];
  temperature: number;
  maxTokens: number;
}) => Promise<string>;

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function parseAndValidateRawOutput(rawText: string):
  | { ok: true; data: RawAiOutput }
  | { ok: false; errorSummary: string; issues?: unknown } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonFences(rawText));
  } catch (err) {
    return {
      ok: false,
      errorSummary: `Invalid JSON: ${err instanceof Error ? err.message : 'parse failed'}`,
    };
  }

  const result = rawAiOutputSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      errorSummary: `Schema validation failed: ${result.error.issues
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; ')}`,
      issues: result.error.issues,
    };
  }

  return { ok: true, data: result.data };
}

function createAnthropicProvider(apiKey: string): LlmProvider {
  const client = new Anthropic({ apiKey });
  return async ({ model, system, messages, maxTokens }) => {
    const response = await client.messages.create({
      model,
      system,
      max_tokens: maxTokens,
      messages,
    });

    const textBlock = response.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new AiPipelineError('AI_INVALID_OUTPUT', 'Anthropic response contained no text block.');
    }
    return textBlock.text;
  };
}

export interface ExtractWithLlmOptions {
  requestText: string;
  answersText?: string;
  model?: string;
  useFakeLlm?: boolean;
  provider?: LlmProvider;
}

export interface ExtractWithLlmResult {
  output: RawAiOutput;
  model: string;
  promptVersion: string;
}

/**
 * Calls the extraction LLM (or fake LLM when USE_FAKE_LLM=true) on the server,
 * validates the output against `rawAiOutputSchema`, and performs at most one
 * automatic retry if the model returns invalid JSON or schema-invalid data.
 */
export async function extractWithLlm(
  options: ExtractWithLlmOptions,
): Promise<ExtractWithLlmResult> {
  const useFake = options.useFakeLlm ?? process.env.USE_FAKE_LLM === 'true';
  if (useFake) {
    const fakeOutput = runFakeLlm(options.requestText);
    const validated = rawAiOutputSchema.parse(fakeOutput);
    return {
      output: validated,
      model: 'fake-llm',
      promptVersion: PROMPT_VERSION,
    };
  }

  const model = options.model ?? process.env.ANTHROPIC_MODEL ?? DEFAULT_ANTHROPIC_MODEL;
  let provider = options.provider;
  if (!provider) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new AiPipelineError(
        'AI_UNAVAILABLE',
        'ANTHROPIC_API_KEY is not configured on the server.',
      );
    }
    provider = createAnthropicProvider(apiKey);
  }

  const initialPrompt = buildExtractionPromptV1({
    requestText: options.requestText,
    answersText: options.answersText,
  });

  const messages: LlmMessageTurn[] = [{ role: 'user', content: initialPrompt }];

  let lastValidationError: { errorSummary: string; issues?: unknown } | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    let rawResponse: string;
    try {
      rawResponse = await provider({
        model,
        system: SYSTEM_PROMPT_V1,
        messages,
        temperature: 0.1,
        maxTokens: 4096,
      });
    } catch (err) {
      if (err instanceof AiPipelineError) {
        throw err;
      }
      throw new AiPipelineError(
        'AI_UNAVAILABLE',
        'AI provider call failed or timed out.',
        err instanceof Error ? err.message : String(err),
      );
    }

    const validated = parseAndValidateRawOutput(rawResponse);
    if (validated.ok) {
      return {
        output: validated.data,
        model,
        promptVersion: PROMPT_VERSION,
      };
    }

    lastValidationError = {
      errorSummary: validated.errorSummary,
      issues: validated.issues,
    };

    if (attempt === 0) {
      messages.push(
        { role: 'assistant', content: rawResponse },
        {
          role: 'user',
          content: `Your previous output failed validation: ${validated.errorSummary}. Return ONLY valid JSON matching the exact schema.`,
        },
      );
    }
  }

  throw new AiPipelineError(
    'AI_INVALID_OUTPUT',
    'Model output failed schema validation after one retry.',
    lastValidationError,
  );
}
