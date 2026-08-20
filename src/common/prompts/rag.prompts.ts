/**
 * RAG Query Prompt Template
 *
 * Combines retrieved document chunks context with user query for AI generation.
 */
export function RAG_QUERY_PROMPT(context: string, question: string): string {
  return `
Use the following retrieved Nigerian legal precedents and document context to answer the question accurately.
If the context does not contain sufficient information, state what is missing while answering to the best of your legal knowledge.

Retrieved Legal Context:
${context}

User Question:
${question}
  `.trim();
}
