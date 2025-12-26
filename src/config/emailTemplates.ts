/**
 * @file emailTemplates.ts
 * @description Email templates configuration
 */

export interface EmailTemplate {
  id: string;
  nameKey: string; // i18n key for template name
  subjectKey: string; // i18n key for subject
  contentKey: string; // i18n key for content
}

// Predefined email templates
export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: "interview",
    nameKey: "templates.interview.name",
    subjectKey: "templates.interview.subject",
    contentKey: "templates.interview.content",
  },
  {
    id: "offer",
    nameKey: "templates.offer.name",
    subjectKey: "templates.offer.subject",
    contentKey: "templates.offer.content",
  },
  {
    id: "rejection",
    nameKey: "templates.rejection.name",
    subjectKey: "templates.rejection.subject",
    contentKey: "templates.rejection.content",
  },
];

// Custom template storage key
export const CUSTOM_TEMPLATES_KEY = "xiaoliang_email_custom_templates";

// Get custom templates from localStorage
export const getCustomTemplates = (): EmailTemplate[] => {
  try {
    const saved = localStorage.getItem(CUSTOM_TEMPLATES_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore parse error
  }
  return [];
};

// Save custom templates to localStorage
export const saveCustomTemplates = (templates: EmailTemplate[]): void => {
  localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(templates));
};

// Replace placeholder in template
export const applyTemplate = (
  template: string,
  candidateName: string | null
): string => {
  const name = candidateName || "候选人";
  return template
    .replace(/\{\{name\}\}/g, name)
    .replace(/\{\{candidateName\}\}/g, name)
    .replace(/\[候选人姓名\]/g, name)
    .replace(/\[Candidate Name\]/g, name);
};

