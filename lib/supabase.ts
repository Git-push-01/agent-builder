/**
 * Supabase Client + Schema
 *
 * Tables required (run this migration in Supabase Dashboard → SQL Editor):
 *
 * CREATE TABLE agent_builds (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   user_id UUID DEFAULT gen_random_uuid(), -- replace with auth.uid() when auth is set up
 *   industry TEXT NOT NULL,
 *   use_case TEXT NOT NULL,
 *   agent_name TEXT NOT NULL,
 *   status TEXT NOT NULL DEFAULT 'pending', -- pending | building | complete | error
 *   current_step TEXT DEFAULT NULL,
 *   config JSONB DEFAULT '{}',
 *   created_at TIMESTAMPTZ DEFAULT now(),
 *   updated_at TIMESTAMPTZ DEFAULT now()
 * );
 *
 * CREATE TABLE agent_build_steps (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   build_id UUID REFERENCES agent_builds(id) ON DELETE CASCADE,
 *   step_key TEXT NOT NULL, -- persona | knowledge | tools | guardrails | memory | routing | testing | deployment
 *   status TEXT NOT NULL DEFAULT 'pending', -- pending | active | complete | error
 *   logs JSONB DEFAULT '[]',
 *   artifacts JSONB DEFAULT '{}',
 *   updated_at TIMESTAMPTZ DEFAULT now()
 * );
 *
 * CREATE TABLE downloads (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   build_id UUID REFERENCES agent_builds(id) ON DELETE CASCADE,
 *   zip_path TEXT,
 *   signed_url TEXT,
 *   signed_url_expires_at TIMESTAMPTZ,
 *   created_at TIMESTAMPTZ DEFAULT now()
 * );
 *
 * -- Row Level Security (enable when auth is configured)
 * -- ALTER TABLE agent_builds ENABLE ROW LEVEL SECURITY;
 * -- CREATE POLICY "Users can manage own builds" ON agent_builds
 * --   USING (user_id = auth.uid());
 * -- ALTER TABLE agent_build_steps ENABLE ROW LEVEL SECURITY;
 * -- CREATE POLICY "Users can view own build steps" ON agent_build_steps
 * --   USING (build_id IN (SELECT id FROM agent_builds WHERE user_id = auth.uid()));
 *
 * -- Storage bucket
 * -- INSERT INTO storage.buckets (id, name, public) VALUES ('agents', 'agents', false);
 */

// For now, we use an in-memory store to make the app work without Supabase.
// Replace with real Supabase client when you have credentials.

import type { BuildStep } from "./types";

export interface BuildRecord {
  id: string;
  user_id: string;
  industry: string;
  use_case: string;
  agent_name: string;
  status: "pending" | "building" | "complete" | "error";
  current_step: string | null;
  config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface BuildStepRecord {
  id: string;
  build_id: string;
  step_key: BuildStep;
  status: "pending" | "active" | "complete" | "error";
  logs: Array<{ text: string; status: string; timestamp: number }>;
  artifacts: Record<string, unknown>;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// In-memory store (works without Supabase for dev/demo)
// ---------------------------------------------------------------------------
const builds = new Map<string, BuildRecord>();
const buildSteps = new Map<string, BuildStepRecord[]>();
const generatedFiles = new Map<string, Map<string, string>>(); // buildId -> filename -> content

const BUILD_STEP_KEYS: BuildStep[] = [
  "persona",
  "knowledge",
  "tools",
  "guardrails",
  "memory",
  "routing",
  "testing",
  "deployment",
];

export function createBuild(data: {
  id: string;
  industry: string;
  use_case: string;
  agent_name: string;
}): BuildRecord {
  const build: BuildRecord = {
    id: data.id,
    user_id: "anonymous",
    industry: data.industry,
    use_case: data.use_case,
    agent_name: data.agent_name,
    status: "pending",
    current_step: null,
    config: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  builds.set(data.id, build);

  // Initialize all step records
  const steps: BuildStepRecord[] = BUILD_STEP_KEYS.map((key) => ({
    id: `${data.id}-${key}`,
    build_id: data.id,
    step_key: key,
    status: "pending" as const,
    logs: [],
    artifacts: {},
    updated_at: new Date().toISOString(),
  }));
  buildSteps.set(data.id, steps);

  return build;
}

export function getBuild(id: string): BuildRecord | undefined {
  return builds.get(id);
}

export function updateBuild(
  id: string,
  updates: Partial<BuildRecord>
): BuildRecord | undefined {
  const build = builds.get(id);
  if (!build) return undefined;
  const updated = { ...build, ...updates, updated_at: new Date().toISOString() };
  builds.set(id, updated);
  return updated;
}

export function getBuildSteps(buildId: string): BuildStepRecord[] {
  return buildSteps.get(buildId) || [];
}

export function updateBuildStep(
  buildId: string,
  stepKey: BuildStep,
  updates: Partial<BuildStepRecord>
): BuildStepRecord | undefined {
  const steps = buildSteps.get(buildId);
  if (!steps) return undefined;
  const idx = steps.findIndex((s) => s.step_key === stepKey);
  if (idx === -1) return undefined;
  steps[idx] = {
    ...steps[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  return steps[idx];
}

export function appendStepLog(
  buildId: string,
  stepKey: BuildStep,
  log: { text: string; status: string; timestamp: number }
): void {
  const steps = buildSteps.get(buildId);
  if (!steps) return;
  const step = steps.find((s) => s.step_key === stepKey);
  if (!step) return;
  step.logs.push(log);
}

export function storeGeneratedFile(
  buildId: string,
  filename: string,
  content: string
): void {
  if (!generatedFiles.has(buildId)) {
    generatedFiles.set(buildId, new Map());
  }
  generatedFiles.get(buildId)!.set(filename, content);
}

export function getGeneratedFiles(
  buildId: string
): Map<string, string> | undefined {
  return generatedFiles.get(buildId);
}
