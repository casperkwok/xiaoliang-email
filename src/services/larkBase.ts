/**
 * @file larkBase.ts
 * @author CK
 * @date 2025-07-13
 * @version 2.0.0
 * @description Lark Base service layer for email assistant
 */

import { bitable, FieldType } from "@lark-base-open/js-sdk";
import type { IEventCbCtx, ThemeModeCtx } from "../types/template";

// Email field info interface
export interface EmailFieldInfo {
  fieldId: string;
  fieldName: string;
  email: string;
}

// Record info with name and email
export interface RecordInfo {
  recordId: string;
  name: string | null;
  emailInfo: EmailFieldInfo | null;
}

export class LarkBaseService {
  /**
   * Get current active table
   */
  async getActiveTable() {
    return await bitable.base.getActiveTable();
  }

  /**
   * Get cell content as string
   */
  async getCellContent(fieldId: string, recordId: string): Promise<string> {
    const table = await this.getActiveTable();
    const cellValue = await table.getCellString(fieldId, recordId);
    return cellValue || "";
  }

  /**
   * Get cell raw value
   */
  async getCellValue(fieldId: string, recordId: string): Promise<unknown> {
    const table = await this.getActiveTable();
    return await table.getCellValue(fieldId, recordId);
  }

  /**
   * Set cell content
   */
  async setCellContent(
    fieldId: string,
    recordId: string,
    value: string
  ): Promise<void> {
    const table = await this.getActiveTable();
    await table.setCellValue(fieldId, recordId, value);
  }

  /**
   * Get field name by id
   */
  async getFieldName(fieldId: string): Promise<string> {
    const table = await this.getActiveTable();
    const field = await table.getFieldById(fieldId);
    return await field.getName();
  }

  /**
   * Get field type by id
   */
  async getFieldType(fieldId: string): Promise<FieldType> {
    const table = await this.getActiveTable();
    const field = await table.getFieldById(fieldId);
    return await field.getType();
  }

  /**
   * Get visible record IDs list
   */
  async getRecordIds(): Promise<string[]> {
    const table = await this.getActiveTable();
    const view = await table.getActiveView();
    const ids = await view.getVisibleRecordIdList();
    return ids.filter((id): id is string => id !== undefined);
  }

  /**
   * Get visible fields list
   */
  async getVisibleFields(): Promise<{ id: string; name: string }[]> {
    const table = await this.getActiveTable();
    const view = await table.getActiveView();
    const fieldIds = await view.getVisibleFieldIdList();

    const fields = await Promise.all(
      fieldIds.map(async (fieldId) => {
        const field = await table.getFieldById(fieldId);
        const name = await field.getName();
        return { id: fieldId, name };
      })
    );

    return fields;
  }

  /**
   * Check if a string is a valid email format
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Find email fields in the current record
   * Returns the first valid email field found
   */
  async findEmailInRecord(recordId: string): Promise<EmailFieldInfo | null> {
    const table = await this.getActiveTable();
    const view = await table.getActiveView();
    const fieldIds = await view.getVisibleFieldIdList();

    for (const fieldId of fieldIds) {
      try {
        const field = await table.getFieldById(fieldId);
        const fieldType = await field.getType();
        const fieldName = await field.getName();

        // Check Email type field first
        if (fieldType === FieldType.Email) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && this.isValidEmail(cellValue)) {
            return {
              fieldId,
              fieldName,
              email: cellValue,
            };
          }
        }

        // Check Text type field for email pattern
        if (fieldType === FieldType.Text) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && this.isValidEmail(cellValue.trim())) {
            return {
              fieldId,
              fieldName,
              email: cellValue.trim(),
            };
          }
        }
      } catch (err) {
        console.warn(`Error checking field ${fieldId}:`, err);
        continue;
      }
    }

    return null;
  }

  /**
   * Find name field in the current record
   * Looks for common name field patterns
   */
  async findNameInRecord(recordId: string): Promise<string | null> {
    const table = await this.getActiveTable();
    const view = await table.getActiveView();
    const fieldIds = await view.getVisibleFieldIdList();

    // Common name field patterns (case insensitive)
    const namePatterns = [
      /^姓名$/i,
      /^名称$/i,
      /^候选人$/i,
      /^name$/i,
      /^candidate$/i,
      /^full\s*name$/i,
      /^联系人$/i,
      /^收件人$/i,
      /姓名/i,
      /名字/i,
      /candidate/i,
    ];

    // Field types that may contain name
    const allowedFieldTypes = [FieldType.Text, FieldType.Url];

    // First pass: look for fields with name-like field names
    for (const fieldId of fieldIds) {
      try {
        const field = await table.getFieldById(fieldId);
        const fieldType = await field.getType();
        const fieldName = await field.getName();

        // Check if field type is allowed
        if (!allowedFieldTypes.includes(fieldType)) continue;

        // Check if field name matches any pattern
        const isNameField = namePatterns.some((pattern) =>
          pattern.test(fieldName)
        );

        if (isNameField) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && cellValue.trim()) {
            return cellValue.trim();
          }
        }
      } catch (err) {
        console.warn(`Error checking field ${fieldId}:`, err);
        continue;
      }
    }

    // Second pass: try to get the first non-email text field value
    for (const fieldId of fieldIds) {
      try {
        const field = await table.getFieldById(fieldId);
        const fieldType = await field.getType();

        if (fieldType === FieldType.Text) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && cellValue.trim() && !this.isValidEmail(cellValue)) {
            return cellValue.trim();
          }
        }
      } catch (err) {
        continue;
      }
    }

    return null;
  }

  /**
   * Get record info including name and email
   */
  async getRecordInfo(recordId: string): Promise<RecordInfo> {
    const [name, emailInfo] = await Promise.all([
      this.findNameInRecord(recordId),
      this.findEmailInRecord(recordId),
    ]);

    return {
      recordId,
      name,
      emailInfo,
    };
  }

  /**
   * Get all email fields in the current record
   */
  async findAllEmailsInRecord(recordId: string): Promise<EmailFieldInfo[]> {
    const table = await this.getActiveTable();
    const view = await table.getActiveView();
    const fieldIds = await view.getVisibleFieldIdList();
    const emails: EmailFieldInfo[] = [];

    for (const fieldId of fieldIds) {
      try {
        const field = await table.getFieldById(fieldId);
        const fieldType = await field.getType();
        const fieldName = await field.getName();

        // Check Email type field
        if (fieldType === FieldType.Email) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && this.isValidEmail(cellValue)) {
            emails.push({
              fieldId,
              fieldName,
              email: cellValue,
            });
          }
        }

        // Check Text type field for email pattern
        if (fieldType === FieldType.Text) {
          const cellValue = await table.getCellString(fieldId, recordId);
          if (cellValue && this.isValidEmail(cellValue.trim())) {
            emails.push({
              fieldId,
              fieldName,
              email: cellValue.trim(),
            });
          }
        }
      } catch (err) {
        console.warn(`Error checking field ${fieldId}:`, err);
        continue;
      }
    }

    return emails;
  }

  /**
   * Listen to selection change
   */
  onSelectionChange(
    callback: (event: {
      data: { fieldId: string | null; recordId: string | null };
    }) => void
  ) {
    return bitable.base.onSelectionChange(callback);
  }

  /**
   * Get current theme mode
   */
  async getTheme(): Promise<"light" | "dark"> {
    try {
      if (
        typeof bitable !== "undefined" &&
        bitable.bridge &&
        bitable.bridge.getTheme
      ) {
        const theme = await bitable.bridge.getTheme();
        return theme === "DARK" ? "dark" : "light";
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    } catch (error) {
      console.warn("Failed to get theme from Lark Base:", error);
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
  }

  /**
   * Listen to theme change
   */
  onThemeChange(callback: (theme: "light" | "dark") => void): () => void {
    try {
      if (
        typeof bitable !== "undefined" &&
        bitable.bridge &&
        bitable.bridge.onThemeChange
      ) {
        return bitable.bridge.onThemeChange(
          (event: IEventCbCtx<ThemeModeCtx>) => {
            const theme = event.data?.theme;
            callback(theme === "DARK" ? "dark" : "light");
          }
        );
      }
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => {
        callback(e.matches ? "dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    } catch (error) {
      console.warn("Failed to listen to theme changes from Lark Base:", error);
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => {
        callback(e.matches ? "dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }
}

// Create singleton instance
export const larkBaseService = new LarkBaseService();
