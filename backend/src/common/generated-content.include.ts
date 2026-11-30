/** Relations returned with every GeneratedContent API response. */
export const GENERATED_CONTENT_INCLUDE = {
  productBrief: true,
  promptTemplate: { select: { id: true, title: true, category: true } },
} as const;
