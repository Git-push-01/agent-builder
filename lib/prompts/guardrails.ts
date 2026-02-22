import type { IndustryTemplate } from "../types";

export function getGuardrailsPrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert in AI safety and compliance. Generate guardrails configuration for an AI agent:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

INDUSTRY COMPLIANCE REQUIREMENTS:
${template.complianceRequirements.map((c) => `- ${c}`).join("\n")}

Generate a complete guardrails configuration in JSON format:
{
  "safetyRules": [
    "Rule with clear trigger condition and action"
  ],
  "piiHandling": {
    "policy": "Description of PII handling approach",
    "detectionPatterns": ["SSN", "credit card", "etc."],
    "redactionStrategy": "How to redact detected PII",
    "retentionPolicy": "How long PII can be stored",
    "consentRequired": true
  },
  "escalationTriggers": [
    {
      "condition": "When this happens",
      "action": "Do this (e.g., transfer to human)",
      "severity": "low|medium|high|critical",
      "notification": "Who gets notified and how"
    }
  ],
  "complianceChecks": [
    {
      "regulation": "Name of regulation",
      "check": "What to check before responding",
      "action": "What to do if check fails"
    }
  ],
  "hallucinationPrevention": [
    "Strategy to prevent hallucinated responses"
  ],
  "contentFilters": {
    "blockedTopics": ["Topics the agent must not discuss"],
    "requiredDisclaimers": ["Disclaimers that must be included"],
    "confidenceThreshold": 0.85,
    "fallbackResponse": "What to say when uncertain"
  },
  "rateLimiting": {
    "maxMessagesPerMinute": 20,
    "maxTokensPerConversation": 8000,
    "cooldownPeriod": "5 minutes after limit reached"
  },
  "inputValidation": {
    "maxInputLength": 2000,
    "blockedPatterns": ["SQL injection patterns", "XSS attempts"],
    "sanitizationRules": ["Strip HTML", "Normalize whitespace"]
  }
}

REQUIREMENTS:
- Generate at least 10 safety rules specific to ${template.label}
- PII detection must cover industry-specific identifiers
- Include at least 5 escalation triggers with severity levels
- Compliance checks must reference actual regulations for ${template.label}
- Hallucination prevention must include at least 5 strategies
- Content filters must include industry-appropriate blocked topics
- Include rate limiting appropriate for the use case

Return ONLY valid JSON, no markdown formatting.`;
}
