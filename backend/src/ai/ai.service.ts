import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { GENERATED_CONTENT_INCLUDE } from '../common/generated-content.include';
import { PrismaService } from '../prisma/prisma.service';
import { AI_SERVICE, AIService } from './ai-service.interface';
import { AIContentGeneration, AIContentResult, ProductBriefInput } from './ai.types';
import { GenerateContentDto } from './dto/generate-content.dto';
import { GenerateImagePromptDto } from './dto/generate-image-prompt.dto';
import { renderPromptTemplate } from './prompt-template.renderer';

@Injectable()
export class AiService {
  constructor(
    @Inject(AI_SERVICE) private readonly aiService: AIService,
    private readonly prisma: PrismaService,
  ) {}

  async generateContent(dto: GenerateContentDto) {
    // Resolve the template first so a bad id fails before anything is written.
    const template = dto.promptTemplateId
      ? await this.findTemplateOrThrow(dto.promptTemplateId)
      : null;

    let brief;
    if (dto.productBriefId) {
      brief = await this.prisma.productBrief.findUnique({ where: { id: dto.productBriefId } });
      if (!brief) {
        throw new NotFoundException(`ProductBrief with id ${dto.productBriefId} not found`);
      }
    } else {
      if (!dto.brief) {
        throw new BadRequestException('Either productBriefId or brief must be provided');
      }
      brief = await this.prisma.productBrief.create({ data: dto.brief });
    }

    const briefInput: ProductBriefInput = brief;
    const result = await this.aiService.generateMarketingContent(briefInput, {
      templateText: template ? renderPromptTemplate(template.promptText, briefInput) : undefined,
    });

    return this.prisma.generatedContent.create({
      data: {
        productBriefId: brief.id,
        promptTemplateId: template?.id ?? null,
        ...toContentFields(result),
        status: 'Pending Review',
      },
      include: GENERATED_CONTENT_INCLUDE,
    });
  }

  async regenerateContent(contentId: string) {
    const existing = await this.prisma.generatedContent.findUnique({
      where: { id: contentId },
      include: { productBrief: true, promptTemplate: true },
    });
    if (!existing) {
      throw new NotFoundException(`GeneratedContent with id ${contentId} not found`);
    }

    const existingResult: AIContentResult = {
      productDescription: existing.productDescription,
      instagramPost: existing.instagramPost,
      tiktokScript: existing.tiktokScript,
      emailCampaign: existing.emailCampaign,
      adCopy: existing.adCopy,
      seoTitle: existing.seoTitle,
      hashtags: existing.hashtags,
      imagePrompt: existing.imagePrompt,
    };

    const briefInput: ProductBriefInput = existing.productBrief;
    const result = await this.aiService.regenerateContent(existingResult, briefInput, {
      templateText: existing.promptTemplate
        ? renderPromptTemplate(existing.promptTemplate.promptText, briefInput)
        : undefined,
    });

    return this.prisma.generatedContent.update({
      where: { id: contentId },
      data: toContentFields(result),
      include: GENERATED_CONTENT_INCLUDE,
    });
  }

  generateImagePrompt(dto: GenerateImagePromptDto) {
    return this.aiService.generateImagePrompt(dto);
  }

  private async findTemplateOrThrow(id: string) {
    const template = await this.prisma.promptTemplate.findUnique({ where: { id } });
    if (!template) {
      throw new NotFoundException(`PromptTemplate with id ${id} not found`);
    }
    return template;
  }
}

function toContentFields(result: AIContentGeneration) {
  return {
    productDescription: result.productDescription,
    instagramPost: result.instagramPost,
    tiktokScript: result.tiktokScript,
    emailCampaign: result.emailCampaign,
    adCopy: result.adCopy,
    seoTitle: result.seoTitle,
    hashtags: result.hashtags,
    imagePrompt: result.imagePrompt,
    aiProvider: result.meta.provider,
    aiModel: result.meta.model,
  };
}
