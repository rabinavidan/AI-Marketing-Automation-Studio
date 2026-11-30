import {
  AIContentGeneration,
  AIContentResult,
  AIGenerationOptions,
  ImagePromptInput,
  ProductBriefInput,
  TrendInput,
} from './ai.types';

/**
 * Contract implemented by both OpenAIService and MockAIService.
 * Callers (AiService / controllers) depend only on this token/interface and
 * never know which concrete implementation is bound — see ai.module.ts.
 *
 * Content-generating methods return `meta` describing which provider really
 * produced the text, so it can be persisted and shown in the UI.
 */
export interface AIService {
  generateMarketingContent(
    brief: ProductBriefInput,
    options?: AIGenerationOptions,
  ): Promise<AIContentGeneration>;
  generateImagePrompt(data: ImagePromptInput): Promise<{ prompt: string }>;
  generateTrendIdeas(): Promise<TrendInput[]>;
  regenerateContent(
    existing: AIContentResult,
    brief: ProductBriefInput,
    options?: AIGenerationOptions,
  ): Promise<AIContentGeneration>;
}

export const AI_SERVICE = Symbol('AI_SERVICE');
