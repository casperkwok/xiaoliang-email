/**
 * @file emailApi.ts
 * @description Email API service for sending emails via backend
 */

import type { EmailConfig } from "../components/EmailConfigModal";

// API base URL - can be configured via environment variable
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://base.xiaoliangai.com";

export interface SendEmailRequest {
  to: string;
  subject: string;
  content: string;
  config: EmailConfig;
}

export interface SendEmailResponse {
  success: boolean;
  message: string;
  data?: {
    messageId?: string;
  };
}

export interface TestConnectionRequest {
  config: {
    smtpServer: string;
    smtpPort: string;
    email: string;
    password: string;
  };
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
}

/**
 * Send email via backend API
 */
export async function sendEmail(
  request: SendEmailRequest
): Promise<SendEmailResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/email/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const data = (await response.json()) as SendEmailResponse;

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `HTTP error! status: ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";
    return {
      success: false,
      message: `Failed to send email: ${errorMessage}`,
    };
  }
}

/**
 * Test SMTP connection via backend API
 */
export async function testConnection(
  request: TestConnectionRequest
): Promise<TestConnectionResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/email/test`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    const data = (await response.json()) as TestConnectionResponse;

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `HTTP error! status: ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";
    return {
      success: false,
      message: `Failed to test connection: ${errorMessage}`,
    };
  }
}
