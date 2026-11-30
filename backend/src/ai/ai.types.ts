export interface ProductBriefInput {
  productName: string;
  productCategory: string;
  targetAudience: string;
  mainBenefits?: string | null;
  toneOfVoice: string;
  language: string;
  platform: string;
  campaignGoal?: string | null;
  additionalNotes?: string | null;
}

export interface AIContentResult {
  productDescription: string;
  instagramPost: string;
  tiktokScript: string;
  emailCampaign: string;
  adCopy: string;
  seoTitle: string;
  hashtags: string[];
  imagePrompt: string;
}

export interface ImagePromptInput {
  productName: string;
  productType?: string;
  visualStyle?: string;
  background?: string;
  lighting?: string;
  mood?: string;
  brandStyle?: string;
  aspectRatio?: string;
  tool?: string;
}

export interface TrendInput {
  name: string;
  category: string;
  description: string;
  suggestedCampaign: string;
  suggestedPlatforms: string[];
  contentIdeas: string[];
}

/** Which concrete AI implementation produced a piece of content. */
export type AIProvider = 'openai' | 'mock';

export interface AIGenerationMeta {
  provider: AIProvider;
  /** Model name for real providers (e.g. "gpt-4o-mini"); null for the mock. */
  model: string | null;
}

/** AIContentResult plus provenance of who actually generated it. */
export interface AIContentGeneration extends AIContentResult {
  meta: AIGenerationMeta;
}

export interface AIGenerationOptions {
  /**
   * Prompt-library template already rendered against the brief
   * (placeholders like {{productName}} substituted). Real providers include it
   * in the model prompt as additional instructions.
   */
  templateText?: string;
}
