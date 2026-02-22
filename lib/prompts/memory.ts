import type { IndustryTemplate } from "../types";

export function getMemoryPrompt(
  template: IndustryTemplate,
  useCase: string,
  agentName: string
): string {
  return `You are an expert in conversational AI memory systems. Configure memory and context management for an AI agent:

AGENT NAME: ${agentName}
INDUSTRY: ${template.label}
USE CASE: ${useCase}

Generate a complete memory configuration in JSON format:
{
  "strategy": "Description of the overall memory strategy",
  "shortTermMemory": {
    "type": "sliding_window",
    "windowSize": 20,
    "tokenLimit": 4000,
    "summarizationEnabled": true,
    "summarizationThreshold": 15
  },
  "longTermMemory": {
    "enabled": true,
    "storage": "redis",
    "ttl": "30 days",
    "indexing": "Description of how long-term memories are indexed",
    "retrievalStrategy": "How relevant past interactions are retrieved"
  },
  "userPreferenceTracking": {
    "enabled": true,
    "trackedPreferences": [
      {
        "name": "preference_key",
        "description": "What this preference tracks",
        "extractionMethod": "How it's extracted from conversation"
      }
    ],
    "persistenceStrategy": "How preferences are persisted"
  },
  "sessionManagement": {
    "persistSessions": true,
    "sessionTimeout": "30 minutes of inactivity",
    "resumeStrategy": "How to resume a session after timeout",
    "crossSessionContext": "What carries over between sessions"
  },
  "contextPrioritization": {
    "rules": [
      "Priority rule for what stays in context"
    ],
    "compressionStrategy": "How to compress context when approaching limits",
    "criticalFields": ["Fields that must always remain in context"]
  },
  "redisConfig": {
    "keyPrefix": "${agentName.toLowerCase().replace(/\\s+/g, '_')}",
    "ttl": 2592000,
    "maxMemoryPolicy": "allkeys-lru"
  }
}

REQUIREMENTS:
- Memory strategy must be appropriate for ${template.label} domain
- Track at least 5 user preferences specific to the use case
- Session management must handle disconnects gracefully
- Context prioritization must preserve compliance-critical information
- Include Redis configuration for production deployment
- Consider the typical conversation patterns in ${template.label}

Return ONLY valid JSON, no markdown formatting.`;
}
