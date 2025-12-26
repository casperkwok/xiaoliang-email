/**
 * @file Footer.tsx
 * @description Footer component with template selector, send email button and config entry
 */
import React, { useState, useRef, useEffect } from "react";
import {
  FiSettings,
  FiSend,
  FiCheck,
  FiAlertCircle,
  FiChevronUp,
  FiFileText,
  FiRefreshCw,
  FiPlus,
} from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import { EmailConfigModal, getSavedEmailConfig } from "./EmailConfigModal";
import type { EmailConfig } from "./EmailConfigModal";
import { EMAIL_TEMPLATES } from "../config/emailTemplates";
import {
  isTemplateCustomized,
  removeCustomizedTemplate,
  getUserCustomTemplates,
  type UserCustomTemplate,
} from "../services/templateStorage";
import { CustomTemplateModal } from "./CustomTemplateModal";
import { Toast } from "./Toast";

// Brand colors
const BRAND_COLOR = "#1069FF";
const BRAND_COLOR_HOVER = "#0052D9";

type FooterProps = {
  onSendEmail: () => Promise<boolean>;
  disabled?: boolean;
  selectedTemplateId: string;
  onTemplateChange: (templateId: string) => void;
  onTemplateReset?: (templateId: string) => void;
  currentSubject?: string;
  currentContent?: string;
};

export const Footer: React.FC<FooterProps> = ({
  onSendEmail,
  disabled = false,
  selectedTemplateId,
  onTemplateChange,
  onTemplateReset,
  currentSubject = "",
  currentContent = "",
}) => {
  const { t } = useTranslation();
  const { isDarkMode } = useThemeContext();
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const [showCustomTemplateModal, setShowCustomTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<UserCustomTemplate | null>(null);
  const [sendStatus, setSendStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [hasConfig, setHasConfig] = useState(() => !!getSavedEmailConfig());
  const templateDropdownRef = useRef<HTMLDivElement>(null);

  // Get user custom templates
  const userCustomTemplates = getUserCustomTemplates();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        templateDropdownRef.current &&
        !templateDropdownRef.current.contains(event.target as Node)
      ) {
        setShowTemplateDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSendClick = async () => {
    if (!hasConfig) {
      setShowConfigModal(true);
      return;
    }

    setSendStatus("sending");
    try {
      const success = await onSendEmail();
      if (success) {
        setSendStatus("success");
        setTimeout(() => setSendStatus("idle"), 2000);
      } else {
        setSendStatus("error");
        setTimeout(() => setSendStatus("idle"), 2000);
      }
    } catch {
      setSendStatus("error");
      setTimeout(() => setSendStatus("idle"), 2000);
    }
  };

  // Get toast message and type based on send status
  const getToastConfig = () => {
    switch (sendStatus) {
      case "sending":
        return {
          isOpen: true,
          type: "loading" as const,
          message: t("email.sending"),
        };
      case "success":
        return {
          isOpen: true,
          type: "success" as const,
          message: t("email.sendSuccess"),
        };
      case "error":
        return {
          isOpen: true,
          type: "error" as const,
          message: t("email.sendFailed"),
        };
      default:
        return {
          isOpen: false,
          type: "loading" as const,
          message: "",
        };
    }
  };

  const toastConfig = getToastConfig();

  const handleConfigSave = (config: EmailConfig) => {
    setHasConfig(!!config.email && !!config.smtpServer);
  };

  const handleTemplateSelect = (templateId: string) => {
    onTemplateChange(templateId);
    setShowTemplateDropdown(false);
  };

  const handleNewCustomTemplate = () => {
    setEditingTemplate(null);
    setShowCustomTemplateModal(true);
    setShowTemplateDropdown(false);
  };

  const handleEditCustomTemplate = (template: UserCustomTemplate) => {
    // When editing, pass current content so user can update the template
    setEditingTemplate(template);
    setShowCustomTemplateModal(true);
    setShowTemplateDropdown(false);
  };

  const handleCustomTemplateSave = (templateId: string) => {
    onTemplateChange(templateId);
    setShowCustomTemplateModal(false);
    setEditingTemplate(null);
  };

  const handleResetTemplate = (e: React.MouseEvent, templateId: string) => {
    e.stopPropagation();
    removeCustomizedTemplate(templateId);
    if (onTemplateReset) {
      onTemplateReset(templateId);
    }
    // If it's the current template, trigger change to reload
    if (templateId === selectedTemplateId) {
      onTemplateChange(templateId);
    }
  };

  // Get current template name
  const getCurrentTemplateName = () => {
    // Check if it's a user custom template
    if (selectedTemplateId.startsWith("custom_")) {
      const template = userCustomTemplates.find(
        (t) => t.id === selectedTemplateId
      );
      return template ? template.name : t("email.selectTemplate");
    }
    const template = EMAIL_TEMPLATES.find(
      (tpl) => tpl.id === selectedTemplateId
    );
    return template ? t(template.nameKey) : t("email.selectTemplate");
  };

  // Determine send button state
  const isButtonDisabled = disabled || sendStatus === "sending";
  const getButtonStyle = () => {
    if (sendStatus === "success") {
      return {
        backgroundColor: "#10B981",
        color: "white",
      };
    }
    if (sendStatus === "error") {
      return {
        backgroundColor: "#EF4444",
        color: "white",
      };
    }
    if (isButtonDisabled) {
      return {
        backgroundColor: isDarkMode
          ? "rgba(255,255,255,0.1)"
          : "rgba(0,0,0,0.08)",
        color: isDarkMode ? "#6b7280" : "#9ca3af",
        cursor: "not-allowed",
      };
    }
    return {
      backgroundColor: BRAND_COLOR,
      color: "white",
      boxShadow: "0 4px 14px rgba(16, 105, 255, 0.35)",
    };
  };

  return (
    <footer
      className="fixed bottom-0 left-0 right-0 z-20"
      style={{
        backgroundColor: isDarkMode
          ? "rgba(31, 41, 55, 0.95)"
          : "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(12px)",
        borderTop: `1px solid ${
          isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
        }`,
      }}
    >
      <div className="flex items-center h-14 justify-between px-3">
        {/* Left side - Template selector, Save button & Config button */}
        <div className="flex items-center space-x-2">
          {/* Save Template Button (only for user custom templates) */}
          {selectedTemplateId.startsWith("custom_") && (
            <button
              onClick={() => {
                const template = userCustomTemplates.find(
                  (t) => t.id === selectedTemplateId
                );
                if (template) {
                  handleEditCustomTemplate(template);
                }
              }}
              className="flex items-center px-2.5 py-1.5 rounded-lg transition-all text-xs"
              style={{
                backgroundColor: isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.08)",
                color: BRAND_COLOR,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = isDarkMode
                  ? "rgba(16, 105, 255, 0.2)"
                  : "rgba(16, 105, 255, 0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.08)";
              }}
              title={t("email.saveCustomTemplate")}
            >
              <FiFileText className="w-3.5 h-3.5 mr-1.5" />
              {t("email.saveCustomTemplate")}
            </button>
          )}

          {/* Template Selector */}
          <div className="relative" ref={templateDropdownRef}>
            <button
              onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
              className="flex items-center px-2.5 py-1.5 rounded-lg transition-all text-xs"
              style={{
                backgroundColor: isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.08)",
                color: BRAND_COLOR,
              }}
            >
              <FiFileText className="w-3.5 h-3.5 mr-1.5" />
              <span className="max-w-[80px] truncate">
                {getCurrentTemplateName()}
              </span>
              <FiChevronUp
                className={`w-3 h-3 ml-1 transition-transform ${
                  showTemplateDropdown ? "" : "rotate-180"
                }`}
              />
            </button>

            {showTemplateDropdown && (
              <div
                className="absolute left-0 bottom-full mb-1 py-1 rounded-lg shadow-xl z-30 min-w-[140px]"
                style={{
                  backgroundColor: isDarkMode ? "#374151" : "white",
                  border: `1px solid ${
                    isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
                  }`,
                  boxShadow: isDarkMode
                    ? "0 10px 40px rgba(0,0,0,0.5)"
                    : "0 10px 40px rgba(0,0,0,0.12)",
                }}
              >
                {EMAIL_TEMPLATES.map((template) => {
                  const isCustomized = isTemplateCustomized(template.id);
                  return (
                    <div
                      key={template.id}
                      className="group relative"
                      onMouseEnter={(e) => {
                        const target = e.currentTarget;
                        target.style.backgroundColor = isDarkMode
                          ? "rgba(255,255,255,0.02)"
                          : "rgba(0,0,0,0.01)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <button
                        onClick={() => handleTemplateSelect(template.id)}
                        className={`w-full px-3 py-2 text-xs text-left transition-colors flex items-center justify-between ${
                          selectedTemplateId === template.id
                            ? "font-medium"
                            : "font-normal"
                        }`}
                        style={{
                          backgroundColor:
                            selectedTemplateId === template.id
                              ? isDarkMode
                                ? "rgba(16, 105, 255, 0.2)"
                                : "rgba(16, 105, 255, 0.1)"
                              : "transparent",
                          color:
                            selectedTemplateId === template.id
                              ? BRAND_COLOR
                              : isDarkMode
                              ? "#d1d5db"
                              : "#374151",
                        }}
                      >
                        <span className="flex items-center">
                          {t(template.nameKey)}
                          {isCustomized && (
                            <span
                              className="ml-1.5 text-[10px] opacity-70"
                              title={t("email.templateCustomized")}
                            >
                              *
                            </span>
                          )}
                        </span>
                        {isCustomized && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleResetTemplate(e, template.id);
                            }}
                            className="ml-2 px-1.5 py-1 rounded transition-all flex items-center justify-center opacity-60 group-hover:opacity-100"
                            style={{
                              color: isDarkMode ? "#9ca3af" : "#6b7280",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = BRAND_COLOR;
                              e.currentTarget.style.backgroundColor = isDarkMode
                                ? "rgba(16, 105, 255, 0.15)"
                                : "rgba(16, 105, 255, 0.08)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = isDarkMode
                                ? "#9ca3af"
                                : "#6b7280";
                              e.currentTarget.style.backgroundColor =
                                "transparent";
                            }}
                            title={t("email.resetTemplate")}
                          >
                            <FiRefreshCw className="w-3 h-3" />
                          </button>
                        )}
                      </button>
                    </div>
                  );
                })}
                <div
                  className="my-1"
                  style={{
                    borderTop: `1px solid ${
                      isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"
                    }`,
                  }}
                />
                {/* User Custom Templates */}
                {userCustomTemplates.length > 0 && (
                  <>
                    {userCustomTemplates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => handleTemplateSelect(template.id)}
                        className={`w-full px-3 py-2 text-xs text-left transition-colors flex items-center justify-between ${
                          selectedTemplateId === template.id
                            ? "font-medium"
                            : "font-normal"
                        }`}
                        style={{
                          backgroundColor:
                            selectedTemplateId === template.id
                              ? isDarkMode
                                ? "rgba(16, 105, 255, 0.2)"
                                : "rgba(16, 105, 255, 0.1)"
                              : "transparent",
                          color:
                            selectedTemplateId === template.id
                              ? BRAND_COLOR
                              : isDarkMode
                              ? "#d1d5db"
                              : "#374151",
                        }}
                        onMouseEnter={(e) => {
                          if (selectedTemplateId !== template.id) {
                            e.currentTarget.style.backgroundColor = isDarkMode
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.03)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedTemplateId !== template.id) {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }
                        }}
                      >
                        <span className="truncate flex-1">{template.name}</span>
                      </button>
                    ))}
                    <div
                      className="my-1"
                      style={{
                        borderTop: `1px solid ${
                          isDarkMode
                            ? "rgba(255,255,255,0.1)"
                            : "rgba(0,0,0,0.06)"
                        }`,
                      }}
                    />
                  </>
                )}
                {/* New Custom Template Button */}
                <button
                  onClick={handleNewCustomTemplate}
                  className="w-full px-3 py-2 text-xs text-left transition-colors flex items-center"
                  style={{
                    backgroundColor: isDarkMode
                      ? "rgba(16, 105, 255, 0.1)"
                      : "rgba(16, 105, 255, 0.08)",
                    color: BRAND_COLOR,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = isDarkMode
                      ? "rgba(16, 105, 255, 0.15)"
                      : "rgba(16, 105, 255, 0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = isDarkMode
                      ? "rgba(16, 105, 255, 0.1)"
                      : "rgba(16, 105, 255, 0.08)";
                  }}
                >
                  <FiPlus className="w-3 h-3 mr-2" />
                  {t("email.newCustomTemplate")}
                </button>
              </div>
            )}
          </div>

          {/* Config button */}
          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center px-2.5 py-1.5 rounded-lg transition-all duration-200"
            style={{
              backgroundColor: isDarkMode
                ? "rgba(255,255,255,0.06)"
                : "rgba(0,0,0,0.04)",
              color: isDarkMode ? "#d1d5db" : "#374151",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isDarkMode
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isDarkMode
                ? "rgba(255,255,255,0.06)"
                : "rgba(0,0,0,0.04)";
            }}
            title={t("emailConfig.title")}
          >
            <FiSettings className="w-3.5 h-3.5" />
            {/* Config status dot - only show when not configured */}
            {!hasConfig && (
              <div
                className="w-1.5 h-1.5 rounded-full ml-1.5"
                style={{
                  backgroundColor: isDarkMode ? "#FBBF24" : "#D97706",
                }}
              />
            )}
          </button>
        </div>

        {/* Right side - Send button */}
        <button
          onClick={handleSendClick}
          disabled={isButtonDisabled}
          className="flex items-center px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200"
          style={getButtonStyle()}
          onMouseEnter={(e) => {
            if (!isButtonDisabled && sendStatus === "idle") {
              e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow =
                "0 6px 20px rgba(16, 105, 255, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isButtonDisabled && sendStatus === "idle") {
              e.currentTarget.style.backgroundColor = BRAND_COLOR;
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 4px 14px rgba(16, 105, 255, 0.35)";
            }
          }}
        >
          {sendStatus === "sending" ? (
            <>
              <div
                className="animate-spin rounded-full h-4 w-4 border-2 border-transparent mr-2"
                style={{ borderTopColor: "white", borderRightColor: "white" }}
              />
              {t("email.sending")}
            </>
          ) : sendStatus === "success" ? (
            <>
              <FiCheck className="w-4 h-4 mr-2" />
              {t("email.sent")}
            </>
          ) : sendStatus === "error" ? (
            <>
              <FiAlertCircle className="w-4 h-4 mr-2" />
              {t("email.failed")}
            </>
          ) : (
            <>
              <FiSend className="w-4 h-4 mr-2" />
              {t("email.send")}
            </>
          )}
        </button>
      </div>

      {/* Config Modal */}
      <EmailConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        onSave={handleConfigSave}
      />

      {/* Custom Template Modal */}
      <CustomTemplateModal
        isOpen={showCustomTemplateModal}
        onClose={() => {
          setShowCustomTemplateModal(false);
          setEditingTemplate(null);
        }}
        onSave={handleCustomTemplateSave}
        template={editingTemplate}
        initialSubject={currentSubject}
        initialContent={currentContent}
      />

      {/* Toast notification for send status */}
      <Toast
        isOpen={toastConfig.isOpen}
        type={toastConfig.type}
        message={toastConfig.message}
        onClose={() => setSendStatus("idle")}
        duration={sendStatus === "sending" ? undefined : 2000}
      />
    </footer>
  );
};
