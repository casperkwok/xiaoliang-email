/**
 * @file App.tsx
 * @description Main application component for email assistant
 */
import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLarkBase } from "./hooks/useLarkBase";
import { useLanguage } from "./hooks/useLanguage";
import { useThemeContext } from "./hooks/useThemeContext";
import { Navbar } from "./components/Navbar";
import { EmailComposer } from "./components/EmailComposer";
import { Footer } from "./components/Footer";
import { ThemeProvider } from "./components/ThemeProvider";
import { getSavedEmailConfig } from "./components/EmailConfigModal";
import { EMAIL_TEMPLATES, applyTemplate } from "./config/emailTemplates";
import { sendEmail } from "./services/emailApi";
import {
  getCustomizedTemplate,
  saveCustomizedTemplate,
  getUserCustomTemplate,
} from "./services/templateStorage";

function AppContent() {
  const { t } = useTranslation();
  const { isLoaded } = useLanguage();
  const { isDarkMode } = useThemeContext();
  const { selection, recordIds, currentIndex, loading, error, switchRecord } =
    useLarkBase();

  // Default to first template
  const [selectedTemplateId, setSelectedTemplateId] = useState("interview");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailContent, setEmailContent] = useState("");

  // Track state for template application
  const lastAppliedRecordIdRef = useRef<string | null>(null);
  const hasInitializedRef = useRef(false);

  // Get template content (with customized version support)
  const getTemplateContent = useCallback(
    (templateId: string, candidateName: string | null) => {
      // Check if it's a user custom template (starts with "custom_")
      if (templateId.startsWith("custom_")) {
        const userTemplate = getUserCustomTemplate(templateId);
        if (userTemplate) {
          // Apply name replacement to user custom template
          const content = applyTemplate(userTemplate.content, candidateName);
          return {
            subject: userTemplate.subject,
            content,
          };
        }
        // If template not found, return empty
        return { subject: "", content: "" };
      }

      // Check if there's a customized version (for predefined templates)
      const customized = getCustomizedTemplate(templateId);
      if (customized) {
        // Use customized version, but still apply name replacement
        const content = applyTemplate(customized.content, candidateName);
        return {
          subject: customized.subject,
          content,
        };
      }

      // Use default template
      const template = EMAIL_TEMPLATES.find((tpl) => tpl.id === templateId);
      if (template) {
        const subject = t(template.subjectKey);
        const content = applyTemplate(t(template.contentKey), candidateName);
        return { subject, content };
      }
      return null;
    },
    [t]
  );

  // Apply template - this actually sets the state
  const applyTemplateToState = useCallback(
    (templateId: string, candidateName: string | null) => {
      const result = getTemplateContent(templateId, candidateName);
      if (result) {
        setEmailSubject(result.subject);
        setEmailContent(result.content);
      }
    },
    [getTemplateContent]
  );

  // Initialize template on first load (when language is ready)
  useEffect(() => {
    if (isLoaded && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      // Apply default template immediately
      applyTemplateToState(selectedTemplateId, null);
    }
  }, [isLoaded, selectedTemplateId, applyTemplateToState]);

  // Handle record change - apply template when switching rows
  // This effect watches for recordId changes and applies template after loading completes
  useEffect(() => {
    // Wait for loading to complete
    if (loading) return;

    // Skip if custom template
    if (selectedTemplateId === "custom") return;

    // Get current record id (use special marker for no selection)
    const currentRecordId = selection.recordId ?? "__no_selection__";

    // Only apply if record actually changed
    if (currentRecordId !== lastAppliedRecordIdRef.current) {
      lastAppliedRecordIdRef.current = currentRecordId;
      applyTemplateToState(selectedTemplateId, selection.candidateName);
    }
  }, [
    loading,
    selection.recordId,
    selection.candidateName,
    selectedTemplateId,
    applyTemplateToState,
  ]);

  // Handle template change from user
  const handleTemplateChange = useCallback(
    (templateId: string) => {
      setSelectedTemplateId(templateId);
      // Apply template (including user custom templates)
      applyTemplateToState(templateId, selection.candidateName);
    },
    [applyTemplateToState, selection.candidateName]
  );

  // Use refs to track latest values for saving
  const emailSubjectRef = useRef(emailSubject);
  const emailContentRef = useRef(emailContent);

  // Update refs when values change
  useEffect(() => {
    emailSubjectRef.current = emailSubject;
  }, [emailSubject]);

  useEffect(() => {
    emailContentRef.current = emailContent;
  }, [emailContent]);

  // Handle content change - save customized template (only for predefined templates)
  const handleContentChange = useCallback(
    (content: string) => {
      setEmailContent(content);
      // Only auto-save for predefined templates (not user custom templates)
      // User custom templates should be saved manually via the save button
      if (
        selectedTemplateId &&
        !selectedTemplateId.startsWith("custom_") &&
        EMAIL_TEMPLATES.some((t) => t.id === selectedTemplateId)
      ) {
        setTimeout(() => {
          saveCustomizedTemplate(
            selectedTemplateId,
            emailSubjectRef.current,
            content
          );
        }, 0);
      }
    },
    [selectedTemplateId]
  );

  // Handle subject change - save customized template (only for predefined templates)
  const handleSubjectChange = useCallback(
    (subject: string) => {
      setEmailSubject(subject);
      // Only auto-save for predefined templates (not user custom templates)
      // User custom templates should be saved manually via the save button
      if (
        selectedTemplateId &&
        !selectedTemplateId.startsWith("custom_") &&
        EMAIL_TEMPLATES.some((t) => t.id === selectedTemplateId)
      ) {
        setTimeout(() => {
          saveCustomizedTemplate(
            selectedTemplateId,
            subject,
            emailContentRef.current
          );
        }, 0);
      }
    },
    [selectedTemplateId]
  );

  // Handle send email
  const handleSendEmail = useCallback(async (): Promise<boolean> => {
    const config = getSavedEmailConfig();

    if (!config) {
      console.error(t("email.configRequired"));
      return false;
    }

    if (!selection.emailInfo) {
      console.error(t("email.noRecipient"));
      return false;
    }

    if (!emailSubject.trim()) {
      console.error(t("email.noSubject"));
      return false;
    }

    if (!emailContent.trim()) {
      console.error(t("email.noContent"));
      return false;
    }

    try {
      // Send email via backend API
      const result = await sendEmail({
        to: selection.emailInfo.email,
        subject: emailSubject,
        content: emailContent,
        config: {
          smtpServer: config.smtpServer,
          smtpPort: config.smtpPort,
          email: config.email,
          password: config.password,
          senderName: config.senderName,
        },
      });

      if (result.success) {
        console.log("Email sent successfully:", result.data?.messageId);
        return true;
      } else {
        console.error("Failed to send email:", result.message);
        return false;
      }
    } catch (error) {
      console.error("Error sending email:", error);
      return false;
    }
  }, [selection.emailInfo, emailSubject, emailContent, t]);

  // Check if send button should be disabled
  const isSendDisabled =
    !selection.emailInfo || !emailSubject.trim() || !emailContent.trim();

  // Loading language state
  if (!isLoaded) {
    return (
      <div
        className={`h-screen w-full flex flex-col overflow-hidden ${
          isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
        }`}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div
              className="animate-spin rounded-full h-8 w-8 border-2 border-transparent mx-auto mb-3"
              style={{ borderTopColor: "#1069FF", borderRightColor: "#1069FF" }}
            />
            <p
              className={`text-sm ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Loading...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className={`h-screen w-full flex flex-col overflow-hidden ${
          isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
        }`}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <p className="text-xl font-semibold text-red-400 mb-2">
              {t("common.error")}
            </p>
            <p className={isDarkMode ? "text-gray-300" : "text-gray-600"}>
              {error.message || t("common.unknownError")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-full flex flex-col overflow-hidden ${
        isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
      }`}
    >
      {/* Navigation bar */}
      <div className="flex-shrink-0">
        <Navbar
          recordIdsLength={recordIds.length}
          currentIndex={currentIndex}
          onSwitchRecord={(direction) => void switchRecord(direction)}
          emailInfo={selection.emailInfo}
        />
      </div>

      {/* Main content - Email composer */}
      <div className="flex-1 min-h-0 pb-14">
        <EmailComposer
          subject={emailSubject}
          content={emailContent}
          onSubjectChange={handleSubjectChange}
          onContentChange={handleContentChange}
          loading={loading}
        />
      </div>

      {/* Footer with template selector and send button */}
      <Footer
        onSendEmail={handleSendEmail}
        disabled={isSendDisabled}
        selectedTemplateId={selectedTemplateId}
        onTemplateChange={handleTemplateChange}
        onTemplateReset={handleTemplateChange}
        currentSubject={emailSubject}
        currentContent={emailContent}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
