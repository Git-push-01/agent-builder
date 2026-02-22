import { NextRequest, NextResponse } from "next/server";
import { startBuild } from "@/lib/agent-generator";
import type { Industry } from "@/lib/types";

const VALID_INDUSTRIES: Industry[] = [
  "healthcare",
  "finance",
  "ecommerce",
  "legal",
  "education",
  "realestate",
  "saas",
  "hr",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { industry, useCase, agentName } = body;

    // Input validation
    if (!industry || !VALID_INDUSTRIES.includes(industry)) {
      return NextResponse.json(
        { error: "Invalid industry. Must be one of: " + VALID_INDUSTRIES.join(", ") },
        { status: 400 }
      );
    }

    if (!useCase || typeof useCase !== "string" || useCase.length > 1000) {
      return NextResponse.json(
        { error: "useCase is required and must be under 1000 characters" },
        { status: 400 }
      );
    }

    if (!agentName || typeof agentName !== "string" || agentName.length > 50) {
      return NextResponse.json(
        { error: "agentName is required and must be under 50 characters" },
        { status: 400 }
      );
    }

    // Sanitize agent name (alphanumeric, spaces, hyphens only)
    const sanitizedName = agentName.replace(/[^a-zA-Z0-9\s\-]/g, "").trim();
    if (!sanitizedName) {
      return NextResponse.json(
        { error: "Agent name must contain at least one alphanumeric character" },
        { status: 400 }
      );
    }

    // Start the build (returns immediately, builds in background)
    const buildId = await startBuild({
      industry: industry as Industry,
      useCase: useCase.trim(),
      agentName: sanitizedName,
    });

    return NextResponse.json({
      agentId: buildId,
      status: "building",
      message: `Build started for ${sanitizedName}`,
    });
  } catch (error) {
    console.error("Generate agent error:", error);
    return NextResponse.json(
      { error: "Failed to start agent generation" },
      { status: 500 }
    );
  }
}
