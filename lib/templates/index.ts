import type { IndustryTemplate, Industry } from "./types";

import healthcare from "./templates/healthcare.json";
import finance from "./templates/finance.json";
import ecommerce from "./templates/ecommerce.json";
import legal from "./templates/legal.json";
import education from "./templates/education.json";
import realestate from "./templates/realestate.json";
import saas from "./templates/saas.json";
import hr from "./templates/hr.json";

const templates: Record<Industry, IndustryTemplate> = {
  healthcare: healthcare as IndustryTemplate,
  finance: finance as IndustryTemplate,
  ecommerce: ecommerce as IndustryTemplate,
  legal: legal as IndustryTemplate,
  education: education as IndustryTemplate,
  realestate: realestate as IndustryTemplate,
  saas: saas as IndustryTemplate,
  hr: hr as IndustryTemplate,
};

export function getTemplate(industry: Industry): IndustryTemplate {
  return templates[industry];
}

export function getAllTemplates(): IndustryTemplate[] {
  return Object.values(templates);
}

export function getIndustryOptions() {
  return getAllTemplates().map((t) => ({
    id: t.id,
    label: t.label,
    icon: t.icon,
    accent: t.accent,
    description: t.description,
  }));
}
