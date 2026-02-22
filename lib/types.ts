// Types for the Agent Builder application

export type Industry =
  | "healthcare"
  | "finance"
  | "ecommerce"
  | "legal"
  | "education"
  | "realestate"
  | "saas"
  | "hr";

export interface IndustryOption {
  id: Industry;
  label: string;
  icon: string;
  accent: string;
  description: string;
}

export interface UseCase {
  title: string;
  description: string;
}

export interface IndustryTemplate {
  id: Industry;
  label: string;
  icon: string;
  accent: string;
  description: string;
  useCases: UseCase[];
  defaultPersona: {
    traits: string[];
    communicationStyle: string;
    tone: string;
  };
  commonTools: string[];
  complianceRequirements: string[];
  knowledgeSources: string[];
  intentCategories: string[];
}

export type BuildStep =
  | "persona"
  | "knowledge"
  | "tools"
  | "guardrails"
  | "memory"
  | "routing"
  | "testing"
  | "deployment";

export interface BuildStepInfo {
  id: BuildStep;
  label: string;
  icon: string;
  description: string;
}

export interface BuildLogEntry {
  text: string;
  status: "active" | "complete" | "error";
  timestamp: number;
}

export interface BuildProgress {
  step: BuildStep;
  status: "pending" | "active" | "complete" | "error";
  logs: BuildLogEntry[];
}

export type ConversationStep =
  | "welcome"
  | "industry"
  | "usecase"
  | "name"
  | "building"
  | "complete"
  | "preview";

export interface ChatMessage {
  id: string;
  role: "bot" | "user";
  content: string;
  timestamp: number;
  component?: "industry-selector" | "usecase-examples" | "name-input" | "build-progress" | "hosting-guide" | "agent-preview";
  componentData?: Record<string, unknown>;
}

export interface AgentConfig {
  id: string;
  name: string;
  industry: Industry;
  useCase: string;
  persona: {
    systemPrompt: string;
    traits: string[];
    communicationStyle: string;
    behavioralRules: string[];
  };
  knowledge: {
    ragConfig: Record<string, unknown>;
    dataSources: string[];
    chunkingStrategy: string;
    embeddingModel: string;
  };
  tools: Array<{
    name: string;
    description: string;
    schema: Record<string, unknown>;
  }>;
  guardrails: {
    safetyRules: string[];
    piiHandling: string;
    escalationTriggers: string[];
    complianceChecks: string[];
    hallucinationPrevention: string[];
  };
  memory: {
    strategy: string;
    windowSize: number;
    longTermStorage: boolean;
    userPreferenceTracking: boolean;
    sessionPersistence: boolean;
  };
  routing: {
    intentCategories: string[];
    decisionTree: Record<string, unknown>;
    humanHandoffConditions: string[];
  };
  testing: {
    happyPaths: string[];
    edgeCases: string[];
    adversarialPrompts: string[];
  };
  deployment: {
    dockerfile: string;
    dockerCompose: string;
    envTemplate: string;
    readme: string;
  };
  createdAt: string;
  status: "building" | "complete" | "error";
}
