import { NextRequest, NextResponse } from "next/server";
import { getBuild, getGeneratedFiles } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const buildId = req.nextUrl.searchParams.get("agentId");

  if (!buildId) {
    return NextResponse.json(
      { error: "Missing agentId parameter" },
      { status: 400 }
    );
  }

  const build = getBuild(buildId);
  if (!build) {
    return NextResponse.json({ error: "Build not found" }, { status: 404 });
  }

  if (build.status !== "complete") {
    return NextResponse.json(
      { error: "Build is not complete yet", status: build.status },
      { status: 409 }
    );
  }

  const files = getGeneratedFiles(buildId);
  if (!files || files.size === 0) {
    return NextResponse.json(
      { error: "No generated files found" },
      { status: 404 }
    );
  }

  // Return file listing and content as JSON (for preview)
  // In production, you'd zip these and upload to Supabase Storage
  const fileList: Record<string, string> = {};
  files.forEach((content, filename) => {
    fileList[filename] = content;
  });

  return NextResponse.json({
    agentId: buildId,
    agentName: build.agent_name,
    industry: build.industry,
    useCase: build.use_case,
    files: fileList,
    fileCount: files.size,
  });
}
