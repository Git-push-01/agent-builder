import type { IndustryTemplate } from "../types";

export function getRoutingPrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert in conversational AI routing and intent classification. Generate routing logic for an AI agent:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

INDUSTRY INTENT CATEGORIES:
${template.intentCategories.map((c) => `- ${c}`).join("\n")}

Generate a complete routing configuration in JSON format:
{
  "intentCategories": [
    {
      "name": "intent_name",
      "description": "What this intent covers",
      "examples": ["Example user message 1", "Example 2", "Example 3"],
      "confidence_threshold": 0.8,
      "handler": "Description of how to handle this intent",
      "priority": "high|medium|low"
    }
  ],
  "decisionTree": {
    "root": {
      "condition": "Initial classification",
      "branches": [
        {
          "intent": "intent_name",
          "next_action": "Description or next node",
          "requires_confirmation": false
        }
      ],
      "fallback": "What to do when no intent matches"
    }
  },
  "humanHandoffConditions": [
    {
      "trigger": "Condition that triggers handoff",
      "priority": "immediate|queued",
      "context_to_pass": ["What info to send to the human agent"],
      "message_to_user": "What to tell the user during handoff"
    }
  ],
  "multiStepFlows": [
    {
      "name": "Flow name",
      "description": "What this multi-step flow accomplishes",
      "steps": [
        {
          "step": 1,
          "action": "What happens at this step",
          "requires_input": true,
          "validation": "How to validate the input"
        }
      ],
      "cancellation": "How the user can exit this flow"
    }
  ],
  "branchingLogic": {
    "failureHandling": "search_web|escalate_to_human|suggest_alternatives",
    "ambiguityResolution": "How to handle ambiguous intents",
    "contextSwitching": "How to handle mid-conversation topic changes"
  },
  "fallbackChain": [
    "Step 1: Try to rephrase the question",
    "Step 2: Search knowledge base with broader terms",
    "Step 3: Offer related topics",
    "Step 4: Escalate to human support"
  ]
}

REQUIREMENTS:
- Include all industry-specific intent categories plus common ones
- Each intent needs at least 3 example utterances
- Decision tree must handle at least 3 levels of depth
- Include at least 3 human handoff conditions with clear triggers
- Multi-step flows should cover the primary use case end-to-end
- Branching logic must include configurable failure handling (human handoff vs. web search)
- Fallback chain must have at least 4 steps

Return ONLY valid JSON, no markdown formatting.`;
}
