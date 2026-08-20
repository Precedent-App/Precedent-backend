/**
 * Document Quality Check Prompt Template
 *
 * Used by QualityProcessor to evaluate extracted document structural integrity.
 */
export function DOCUMENT_QUALITY_PROMPT(documentText: string): string {
  return `
You are an expert legal document quality auditor.
Analyze the following extracted legal document text and check for:
1. Extraction completeness (are headers, citations, and judgment text fully readable?)
2. Structural integrity (missing pages, broken OCR artifacts, or corrupted text)
3. Formatting quality rating (High, Medium, Needs Review)

Extracted Text:
${documentText}
  `.trim();
}
