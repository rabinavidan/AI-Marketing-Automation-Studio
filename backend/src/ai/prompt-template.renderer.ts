import { ProductBriefInput } from './ai.types';

const PLACEHOLDER = /\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g;

const BRIEF_KEYS: ReadonlyArray<keyof ProductBriefInput> = [
  'productName',
  'productCategory',
  'targetAudience',
  'mainBenefits',
  'toneOfVoice',
  'language',
  'platform',
  'campaignGoal',
  'additionalNotes',
];

/**
 * Substitutes {{placeholder}} tokens in a prompt-library template with values
 * from a product brief. Known brief fields that are empty become
 * "not specified"; placeholders that aren't brief fields (e.g. {{aspectRatio}}
 * on image templates) are left untouched so the model can still see them.
 */
export function renderPromptTemplate(templateText: string, brief: ProductBriefInput): string {
  return templateText.replace(PLACEHOLDER, (match, key: string) => {
    if (!(BRIEF_KEYS as ReadonlyArray<string>).includes(key)) return match;
    const value = brief[key as keyof ProductBriefInput];
    return value && String(value).trim() ? String(value).trim() : 'not specified';
  });
}
