/**
 * @file templateStorage.ts
 * @description Template customization storage service
 */

export interface CustomizedTemplate {
  templateId: string;
  subject: string;
  content: string;
  updatedAt: string;
}

export interface UserCustomTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY_CUSTOMIZED = "xiaoliang_email_customized_templates";
const STORAGE_KEY_USER_TEMPLATES = "xiaoliang_email_user_templates";

/**
 * Get all customized templates (for predefined templates)
 */
export function getCustomizedTemplates(): Record<string, CustomizedTemplate> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CUSTOMIZED);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore parse error
  }
  return {};
}

/**
 * Get customized template by ID (for predefined templates)
 */
export function getCustomizedTemplate(
  templateId: string
): CustomizedTemplate | null {
  const templates = getCustomizedTemplates();
  return templates[templateId] || null;
}

/**
 * Save customized template (for predefined templates)
 */
export function saveCustomizedTemplate(
  templateId: string,
  subject: string,
  content: string
): void {
  try {
    const templates = getCustomizedTemplates();
    templates[templateId] = {
      templateId,
      subject,
      content,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY_CUSTOMIZED, JSON.stringify(templates));
  } catch (error) {
    console.error("Failed to save customized template:", error);
  }
}

/**
 * Remove customized template (reset to default)
 */
export function removeCustomizedTemplate(templateId: string): void {
  try {
    const templates = getCustomizedTemplates();
    delete templates[templateId];
    localStorage.setItem(STORAGE_KEY_CUSTOMIZED, JSON.stringify(templates));
  } catch (error) {
    console.error("Failed to remove customized template:", error);
  }
}

/**
 * Check if template has been customized
 */
export function isTemplateCustomized(templateId: string): boolean {
  return getCustomizedTemplate(templateId) !== null;
}

// ========== User Custom Templates (Multiple) ==========

/**
 * Get all user custom templates
 */
export function getUserCustomTemplates(): UserCustomTemplate[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_USER_TEMPLATES);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore parse error
  }
  return [];
}

/**
 * Get user custom template by ID
 */
export function getUserCustomTemplate(id: string): UserCustomTemplate | null {
  const templates = getUserCustomTemplates();
  return templates.find((t) => t.id === id) || null;
}

/**
 * Create a new user custom template
 */
export function createUserCustomTemplate(
  name: string,
  subject: string,
  content: string
): UserCustomTemplate {
  const templates = getUserCustomTemplates();
  const newTemplate: UserCustomTemplate = {
    id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    subject,
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  templates.push(newTemplate);
  localStorage.setItem(STORAGE_KEY_USER_TEMPLATES, JSON.stringify(templates));
  return newTemplate;
}

/**
 * Update user custom template
 */
export function updateUserCustomTemplate(
  id: string,
  name: string,
  subject: string,
  content: string
): boolean {
  try {
    const templates = getUserCustomTemplates();
    const index = templates.findIndex((t) => t.id === id);
    if (index === -1) return false;

    templates[index] = {
      ...templates[index],
      name,
      subject,
      content,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY_USER_TEMPLATES, JSON.stringify(templates));
    return true;
  } catch (error) {
    console.error("Failed to update user custom template:", error);
    return false;
  }
}

/**
 * Delete user custom template
 */
export function deleteUserCustomTemplate(id: string): boolean {
  try {
    const templates = getUserCustomTemplates();
    const filtered = templates.filter((t) => t.id !== id);
    localStorage.setItem(STORAGE_KEY_USER_TEMPLATES, JSON.stringify(filtered));
    return filtered.length !== templates.length;
  } catch (error) {
    console.error("Failed to delete user custom template:", error);
    return false;
  }
}
