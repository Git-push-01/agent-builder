import type { IndustryTemplate } from "../types";

export function getKnowledgePrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert in RAG (Retrieval-Augmented Generation) system design. Configure a knowledge base for an AI agent:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

SUGGESTED KNOWLEDGE SOURCES FOR THIS INDUSTRY:
${template.knowledgeSources.map((s) => `- ${s}`).join("\n")}

Generate a complete RAG configuration in JSON format:
{
  "ragConfig": {
    "embeddingModel": "text-embedding-3-small or alternative",
    "vectorDatabase": "qdrant",
    "chunkSize": 512,
    "chunkOverlap": 50,
    "topK": 5,
    "similarityThreshold": 0.75,
    "rerankingEnabled": true,
    "rerankingModel": "cross-encoder model name"
  },
  "dataSources": [
    {
      "name": "Source name",
      "type": "pdf|url|database|api",
      "description": "What this source contains",
      "priority": "high|medium|low",
      "updateFrequency": "daily|weekly|monthly|static"
    }
  ],
  "chunkingStrategy": "A detailed description of the optimal chunking approach for this domain",
  "embeddingModel": "Recommended embedding model with reasoning",
  "indexingPipeline": {
    "preprocessingSteps": ["step1", "step2"],
    "metadataExtraction": ["field1", "field2"],
    "qualityChecks": ["check1", "check2"]
  },
  "retrievalStrategy": "Description of how to retrieve and rank results for this use case",
  "sampleDocuments": [
    {
      "title": "Example document that should be in the knowledge base",
      "content": "A representative sample (100-200 words)",
      "metadata": {"category": "example", "priority": "high"}
    }
  ]
}

REQUIREMENTS:
- Include at least 6 data sources specific to ${template.label}
- Chunking strategy must be optimized for the content type (medical docs, legal contracts, etc.)
- Include at least 2 sample documents with realistic content
- Metadata extraction should capture domain-specific fields
- Consider the compliance requirements for this industry

Return ONLY valid JSON, no markdown formatting.`;
}
