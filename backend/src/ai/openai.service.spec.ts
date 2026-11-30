import { OpenAIService } from './openai.service';
import { ProductBriefInput } from './ai.types';

describe('OpenAIService', () => {
  const brief: ProductBriefInput = {
    productName: 'Lumina Vitamin C Serum',
    productCategory: 'Brightening Serum',
    targetAudience: 'Women 25-45',
    mainBenefits: 'brightens skin tone',
    toneOfVoice: 'Scientific',
    language: 'English',
    platform: 'Instagram',
  };

  const validContent = {
    productDescription: 'desc',
    instagramPost: 'ig',
    tiktokScript: 'tt',
    emailCampaign: 'email',
    adCopy: 'ad',
    seoTitle: 'seo',
    hashtags: ['glow'],
    imagePrompt: 'img',
  };

  let service: OpenAIService;
  let create: jest.Mock;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'test-key';
    service = new OpenAIService();
    create = jest.fn();
    // Replace the network client; no real API call is made in unit tests.
    (service as unknown as { client: unknown }).client = { chat: { completions: { create } } };
    jest
      .spyOn((service as unknown as { logger: { warn: () => void } }).logger, 'warn')
      .mockImplementation();
  });

  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  it('tags successful model output as provider "openai" with the served model name', async () => {
    create.mockResolvedValue({
      model: 'gpt-4o-mini-2024-07-18',
      choices: [{ message: { content: JSON.stringify(validContent) } }],
    });

    const result = await service.generateMarketingContent(brief);

    expect(result.instagramPost).toBe('ig');
    expect(result.meta).toEqual({ provider: 'openai', model: 'gpt-4o-mini-2024-07-18' });
  });

  it('tags fallback output as provider "mock" when the API call fails', async () => {
    create.mockRejectedValue(new Error('401 invalid api key'));

    const result = await service.generateMarketingContent(brief);

    expect(result.meta).toEqual({ provider: 'mock', model: null });
    expect(result.productDescription.length).toBeGreaterThan(0);
  });

  it('tags fallback output as provider "mock" when the response is not valid content JSON', async () => {
    create.mockResolvedValue({
      model: 'gpt-4o-mini',
      choices: [{ message: { content: '{"oops":1}' } }],
    });

    const result = await service.generateMarketingContent(brief);

    expect(result.meta.provider).toBe('mock');
  });

  it('includes the rendered prompt-library template in the model prompt', async () => {
    create.mockResolvedValue({
      model: 'gpt-4o-mini',
      choices: [{ message: { content: JSON.stringify(validContent) } }],
    });

    await service.generateMarketingContent(brief, {
      templateText: 'Write 3 short ad copy variants for Lumina Vitamin C Serum.',
    });

    const userMessage = create.mock.calls[0][0].messages[1].content as string;
    expect(userMessage).toContain('prompt library');
    expect(userMessage).toContain('Write 3 short ad copy variants for Lumina Vitamin C Serum.');
  });

  it('omits the template section when no template is given', () => {
    expect(service.buildContentPrompt(brief)).not.toContain('prompt library');
  });
});
