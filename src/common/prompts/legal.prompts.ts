/**
 * Legal Summary Prompt Template
 *
 * Generates structured legal summaries for uploaded judgments/documents.
 */
export function LEGAL_SUMMARY_PROMPT(fullText: string): string {
  return `
You are a Nigerian legal research assistant. 
Summarize the following legal document clearly and concisely.
Include:
- Key facts
- Legal principles
- Court decision (if applicable)
- Important citations
- Ratio decidendi (if applicable)

Document:
${fullText}
  `.trim();
}
