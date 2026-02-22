import { NextRequest, NextResponse } from "next/server";
import { getTemplate, getAllTemplates, getIndustryOptions } from "@/lib/templates";
import type { Industry } from "@/lib/types";

export async function GET(req: NextRequest) {
  const industry = req.nextUrl.searchParams.get("industry") as Industry | null;

  if (industry) {
    try {
      const template = getTemplate(industry);
      return NextResponse.json({
        industry: template.id,
        label: template.label,
        icon: template.icon,
        accent: template.accent,
        examples: template.useCases,
        defaults: {
          persona: template.defaultPersona,
          tools: template.commonTools,
          compliance: template.complianceRequirements,
          knowledgeSources: template.knowledgeSources,
          intentCategories: template.intentCategories,
        },
      });
    } catch {
      return NextResponse.json(
        { error: `Invalid industry: ${industry}` },
        { status: 400 }
      );
    }
  }

  // Return all industry options
  return NextResponse.json({
    industries: getIndustryOptions(),
    total: getAllTemplates().length,
  });
}
