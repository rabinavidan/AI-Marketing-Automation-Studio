import { renderPromptTemplate } from './prompt-template.renderer';
import { ProductBriefInput } from './ai.types';

describe('renderPromptTemplate', () => {
  const brief: ProductBriefInput = {
    productName: 'Lumina Vitamin C Serum',
    productCategory: 'Brightening Serum',
    targetAudience: 'Women 25-45',
    mainBenefits: '  brightens skin tone ',
    toneOfVoice: 'Scientific',
    language: 'English',
    platform: 'Instagram',
    campaignGoal: null,
  };

  it('substitutes brief fields, tolerating whitespace inside braces', () => {
    const out = renderPromptTemplate(
      'Post for {{productName}} ({{ productCategory }}) aimed at {{targetAudience}} on {{platform}}.',
      brief,
    );
    expect(out).toBe(
      'Post for Lumina Vitamin C Serum (Brightening Serum) aimed at Women 25-45 on Instagram.',
    );
  });

  it('trims values and marks empty known fields as "not specified"', () => {
    expect(
      renderPromptTemplate('{{mainBenefits}} / {{campaignGoal}} / {{additionalNotes}}', brief),
    ).toBe('brightens skin tone / not specified / not specified');
  });

  it('leaves placeholders that are not brief fields untouched', () => {
    expect(renderPromptTemplate('{{productName}} at {{aspectRatio}} for {{tool}}', brief)).toBe(
      'Lumina Vitamin C Serum at {{aspectRatio}} for {{tool}}',
    );
  });

  it('works with Hebrew template text', () => {
    expect(renderPromptTemplate('כתוב תיאור מוצר עבור {{productName}}', brief)).toBe(
      'כתוב תיאור מוצר עבור Lumina Vitamin C Serum',
    );
  });
});
