-- AlterTable
ALTER TABLE "generated_content" ADD COLUMN     "aiModel" TEXT,
ADD COLUMN     "aiProvider" TEXT NOT NULL DEFAULT 'mock',
ADD COLUMN     "promptTemplateId" TEXT;

-- AddForeignKey
ALTER TABLE "generated_content" ADD CONSTRAINT "generated_content_promptTemplateId_fkey" FOREIGN KEY ("promptTemplateId") REFERENCES "prompt_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
