import type { IndustryTemplate } from "../types";

export function getToolsPrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert in AI agent tool design. Generate tool/function definitions for an AI agent:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

COMMON TOOLS FOR THIS INDUSTRY:
${template.commonTools.map((t) => `- ${t}`).join("\n")}

Generate a complete tools configuration in JSON format:
{
  "tools": [
    {
      "name": "tool_function_name",
      "description": "What this tool does and when to use it",
      "category": "data_retrieval|action|calculation|communication",
      "schema": {
        "type": "function",
        "function": {
          "name": "tool_function_name",
          "description": "Detailed description",
          "parameters": {
            "type": "object",
            "properties": {
              "param1": {
                "type": "string",
                "description": "What this parameter is for"
              }
            },
            "required": ["param1"]
          }
        }
      },
      "implementation": "A Python code stub for this tool (10-20 lines)",
      "errorHandling": "How errors should be handled",
      "rateLimit": "Expected rate limit if calling an external API",
      "authentication": "What auth is needed (API key, OAuth, etc.)"
    }
  ],
  "toolChains": [
    {
      "name": "Chain name",
      "description": "A sequence of tools called together",
      "steps": ["tool1", "tool2", "tool3"]
    }
  ],
  "costPerCall": {
    "tool_name": "$0.001 per call estimate"
  }
}

REQUIREMENTS:
- Generate 5-8 tools specific to the use case
- Each tool must have a valid OpenAI function schema
- Include realistic Python implementation stubs
- Include at least 2 tool chains (common sequences)
- Consider rate limits and authentication requirements
- Tools must be safe — no arbitrary code execution, no credential exfiltration
- Include cost estimates per tool call where applicable

SECURITY CONSTRAINTS:
- Never generate tools that can execute arbitrary commands
- Never generate tools that access credentials or secrets outside .env
- Network access must be scoped to documented APIs only
- All tool inputs must be validated and sanitized

Return ONLY valid JSON, no markdown formatting.`;
}
