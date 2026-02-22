import type { IndustryTemplate } from "../types";

export function getPersonaPrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert AI agent designer. Generate a complete persona configuration for an AI agent with the following specifications:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

INDUSTRY CONTEXT:
- Default traits: ${template.defaultPersona.traits.join(", ")}
- Communication style: ${template.defaultPersona.communicationStyle}
- Tone: ${template.defaultPersona.tone}

Generate the following in JSON format:
{
  "systemPrompt": "A comprehensive system prompt (500-800 words) that defines who ${agentName} is, what it does, how it communicates, and its core behavioral rules. Include specific instructions for the ${template.label} domain and the use case: ${useCase}",
  "traits": ["list", "of", "5-7", "personality", "traits"],
  "communicationStyle": "A detailed description of how the agent communicates",
  "behavioralRules": [
    "Rule 1: Always...",
    "Rule 2: Never...",
    "Rule 3: When uncertain..."
  ],
  "sampleGreeting": "A sample greeting message the agent would use",
  "sampleResponses": [
    "Example response demonstrating the agent's personality and style"
  ]
}

REQUIREMENTS:
- The system prompt must be production-ready and comprehensive
- Traits should be specific to the ${template.label} industry
- Include at least 8 behavioral rules
- Communication style should match the use case
- Sample responses should demonstrate the agent handling a typical scenario
- The persona should feel authentic, not generic

Return ONLY valid JSON, no markdown formatting.`;
}
