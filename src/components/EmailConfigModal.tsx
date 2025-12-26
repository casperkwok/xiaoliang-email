/**
 * @file EmailConfigModal.tsx
 * @description Email configuration modal component
 */
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import {
  FiX,
  FiCheck,
  FiAlertCircle,
  FiServer,
  FiMail,
  FiLock,
  FiUser,
  FiRefreshCw,
} from "react-icons/fi";
import { testConnection } from "../services/emailApi";

// Brand colors
const BRAND_COLOR = "#1069FF";
const BRAND_COLOR_HOVER = "#0052D9";

export interface EmailConfig {
  smtpServer: string;
  smtpPort: string;
  email: string;
  password: string;
  senderName: string;
}

type EmailConfigModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: EmailConfig) => void;
  initialConfig?: EmailConfig | null;
};

const STORAGE_KEY = "xiaoliang_email_config";

export const EmailConfigModal: React.FC<EmailConfigModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialConfig,
}) => {
  const { t } = useTranslation();
  const { isDarkMode } = useThemeContext();

  const [config, setConfig] = useState<EmailConfig>({
    smtpServer: "",
    smtpPort: "587",
    email: "",
    password: "",
    senderName: "",
  });

  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "success" | "error"
  >("idle");

  const [testStatus, setTestStatus] = useState<
    "idle" | "testing" | "success" | "error"
  >("idle");
  const [testMessage, setTestMessage] = useState<string>("");

  // Load config from localStorage or props
  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    } else {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setConfig(JSON.parse(saved));
        } catch {
          // Ignore parse error
        }
      }
    }
  }, [initialConfig, isOpen]);

  const handleChange = (field: keyof EmailConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleTestConnection = async () => {
    if (
      !config.smtpServer ||
      !config.smtpPort ||
      !config.email ||
      !config.password
    ) {
      setTestStatus("error");
      setTestMessage(t("emailConfig.testFailed"));
      setTimeout(() => {
        setTestStatus("idle");
        setTestMessage("");
      }, 2000);
      return;
    }

    setTestStatus("testing");
    setTestMessage("");

    try {
      const result = await testConnection({
        config: {
          smtpServer: config.smtpServer,
          smtpPort: config.smtpPort,
          email: config.email,
          password: config.password,
        },
      });

      if (result.success) {
        setTestStatus("success");
        setTestMessage(t("emailConfig.testSuccess"));
      } else {
        setTestStatus("error");
        setTestMessage(result.message || t("emailConfig.testFailed"));
      }

      setTimeout(() => {
        setTestStatus("idle");
        setTestMessage("");
      }, 3000);
    } catch (error) {
      setTestStatus("error");
      setTestMessage(
        error instanceof Error ? error.message : t("emailConfig.testFailed")
      );
      setTimeout(() => {
        setTestStatus("idle");
        setTestMessage("");
      }, 3000);
    }
  };

  const handleSave = () => {
    setSaveStatus("saving");

    try {
      // Save to localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      onSave(config);
      setSaveStatus("success");

      setTimeout(() => {
        setSaveStatus("idle");
        onClose();
      }, 1000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  const isValid =
    config.smtpServer && config.smtpPort && config.email && config.password;

  if (!isOpen) return null;

  // Input field component
  const InputField: React.FC<{
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    type?: string;
    icon: React.ReactNode;
  }> = ({ label, value, onChange, placeholder, type = "text", icon }) => (
    <div>
      <label
        className={`block text-xs font-medium mb-1 ${
          isDarkMode ? "text-gray-400" : "text-gray-500"
        }`}
      >
        {label}
      </label>
      <div className="relative">
        <div
          className={`absolute left-3 top-1/2 -translate-y-1/2 ${
            isDarkMode ? "text-gray-500" : "text-gray-400"
          }`}
        >
          {icon}
        </div>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg outline-none transition-all duration-200 ${
            isDarkMode
              ? "bg-gray-700/50 text-gray-100 placeholder-gray-500"
              : "bg-gray-50 text-gray-900 placeholder-gray-400"
          }`}
          style={{
            border: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"
            }`,
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = BRAND_COLOR;
            e.currentTarget.style.boxShadow = `0 0 0 2px ${BRAND_COLOR}20`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = isDarkMode
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.08)";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>
    </div>
  );

  // Use Portal to render modal at document.body level
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 transition-opacity duration-300"
        style={{
          backgroundColor: isDarkMode ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.5)",
          backdropFilter: "blur(4px)",
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 my-auto flex flex-col"
        style={{
          backgroundColor: isDarkMode ? "#1f2937" : "white",
          boxShadow: isDarkMode
            ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
            : "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          maxHeight: "calc(100vh - 32px)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3 flex-shrink-0"
          style={{
            borderBottom: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
            }`,
          }}
        >
          <div className="flex items-center">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center mr-2.5"
              style={{
                backgroundColor: isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.1)",
              }}
            >
              <FiMail className="w-4 h-4" style={{ color: BRAND_COLOR }} />
            </div>
            <h2
              className={`text-base font-semibold ${
                isDarkMode ? "text-gray-100" : "text-gray-900"
              }`}
            >
              {t("emailConfig.title")}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{
              backgroundColor: isDarkMode
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isDarkMode
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isDarkMode
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)";
            }}
          >
            <FiX
              className={`w-4 h-4 ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            />
          </button>
        </div>

        {/* Content */}
        <div
          className="px-5 py-4 space-y-3.5 overflow-y-auto"
          style={{ maxHeight: "calc(100vh - 200px)" }}
        >
          {/* SMTP Server & Port in a row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <InputField
                label={t("emailConfig.smtpServer")}
                value={config.smtpServer}
                onChange={(v) => handleChange("smtpServer", v)}
                placeholder={t("emailConfig.smtpServerPlaceholder")}
                icon={<FiServer className="w-4 h-4" />}
              />
            </div>
            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  isDarkMode ? "text-gray-400" : "text-gray-500"
                }`}
              >
                {t("emailConfig.smtpPort")}
              </label>
              <input
                type="text"
                value={config.smtpPort}
                onChange={(e) => handleChange("smtpPort", e.target.value)}
                placeholder={t("emailConfig.smtpPortPlaceholder")}
                className={`w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-200 text-center ${
                  isDarkMode
                    ? "bg-gray-700/50 text-gray-100 placeholder-gray-500"
                    : "bg-gray-50 text-gray-900 placeholder-gray-400"
                }`}
                style={{
                  border: `1px solid ${
                    isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"
                  }`,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = BRAND_COLOR;
                  e.currentTarget.style.boxShadow = `0 0 0 2px ${BRAND_COLOR}20`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = isDarkMode
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.08)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <InputField
            label={t("emailConfig.email")}
            value={config.email}
            onChange={(v) => handleChange("email", v)}
            placeholder={t("emailConfig.emailPlaceholder")}
            type="email"
            icon={<FiMail className="w-4 h-4" />}
          />

          <InputField
            label={t("emailConfig.password")}
            value={config.password}
            onChange={(v) => handleChange("password", v)}
            placeholder={t("emailConfig.passwordPlaceholder")}
            type="password"
            icon={<FiLock className="w-4 h-4" />}
          />

          <InputField
            label={t("emailConfig.senderName")}
            value={config.senderName}
            onChange={(v) => handleChange("senderName", v)}
            placeholder={t("emailConfig.senderNamePlaceholder")}
            icon={<FiUser className="w-4 h-4" />}
          />
        </div>

        {/* Test result message */}
        {testMessage && (
          <div
            className="px-5 py-2 mx-5 rounded-lg text-sm"
            style={{
              backgroundColor:
                testStatus === "success"
                  ? isDarkMode
                    ? "rgba(16, 185, 129, 0.15)"
                    : "rgba(16, 185, 129, 0.1)"
                  : isDarkMode
                  ? "rgba(239, 68, 68, 0.15)"
                  : "rgba(239, 68, 68, 0.1)",
              color:
                testStatus === "success"
                  ? isDarkMode
                    ? "#10B981"
                    : "#065F46"
                  : isDarkMode
                  ? "#EF4444"
                  : "#991B1B",
            }}
          >
            <div className="flex items-center">
              {testStatus === "success" ? (
                <FiCheck className="w-4 h-4 mr-2" />
              ) : (
                <FiAlertCircle className="w-4 h-4 mr-2" />
              )}
              <span>{testMessage}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          className="flex items-center justify-between px-5 py-3 flex-shrink-0"
          style={{
            borderTop: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
            }`,
            backgroundColor: isDarkMode
              ? "rgba(0,0,0,0.2)"
              : "rgba(0,0,0,0.02)",
          }}
        >
          {/* Left side - Test connection button */}
          <button
            onClick={handleTestConnection}
            disabled={!isValid || testStatus === "testing"}
            className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center"
            style={{
              backgroundColor:
                !isValid || testStatus === "testing"
                  ? isDarkMode
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.04)"
                  : isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.08)",
              color:
                !isValid || testStatus === "testing"
                  ? isDarkMode
                    ? "#6b7280"
                    : "#9ca3af"
                  : BRAND_COLOR,
              cursor:
                !isValid || testStatus === "testing"
                  ? "not-allowed"
                  : "pointer",
            }}
            onMouseEnter={(e) => {
              if (isValid && testStatus !== "testing") {
                e.currentTarget.style.backgroundColor = isDarkMode
                  ? "rgba(16, 105, 255, 0.2)"
                  : "rgba(16, 105, 255, 0.12)";
              }
            }}
            onMouseLeave={(e) => {
              if (isValid && testStatus !== "testing") {
                e.currentTarget.style.backgroundColor = isDarkMode
                  ? "rgba(16, 105, 255, 0.15)"
                  : "rgba(16, 105, 255, 0.08)";
              }
            }}
          >
            {testStatus === "testing" ? (
              <>
                <div
                  className="animate-spin rounded-full h-4 w-4 border-2 border-transparent mr-2"
                  style={{
                    borderTopColor: BRAND_COLOR,
                    borderRightColor: BRAND_COLOR,
                  }}
                />
                {t("emailConfig.testing")}
              </>
            ) : (
              <>
                <FiRefreshCw className="w-4 h-4 mr-2" />
                {t("emailConfig.testConnection")}
              </>
            )}
          </button>

          {/* Right side - Cancel and Save buttons */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200"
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
            >
              {t("emailConfig.cancel")}
            </button>
            <button
              onClick={handleSave}
              disabled={!isValid || saveStatus === "saving"}
              className="px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center"
              style={{
                backgroundColor: !isValid
                  ? isDarkMode
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.08)"
                  : saveStatus === "success"
                  ? "#10B981"
                  : saveStatus === "error"
                  ? "#EF4444"
                  : BRAND_COLOR,
                color: !isValid
                  ? isDarkMode
                    ? "#6b7280"
                    : "#9ca3af"
                  : "white",
                cursor: !isValid ? "not-allowed" : "pointer",
                boxShadow:
                  isValid && saveStatus === "idle"
                    ? `0 4px 14px ${BRAND_COLOR}50`
                    : "none",
              }}
              onMouseEnter={(e) => {
                if (isValid && saveStatus === "idle") {
                  e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
                  e.currentTarget.style.transform = "translateY(-1px)";
                }
              }}
              onMouseLeave={(e) => {
                if (isValid && saveStatus === "idle") {
                  e.currentTarget.style.backgroundColor = BRAND_COLOR;
                  e.currentTarget.style.transform = "translateY(0)";
                }
              }}
            >
              {saveStatus === "saving" ? (
                <>
                  <div
                    className="animate-spin rounded-full h-4 w-4 border-2 border-transparent mr-2"
                    style={{
                      borderTopColor: "white",
                      borderRightColor: "white",
                    }}
                  />
                  {t("emailConfig.save")}
                </>
              ) : saveStatus === "success" ? (
                <>
                  <FiCheck className="w-4 h-4 mr-1.5" />
                  {t("emailConfig.saved")}
                </>
              ) : saveStatus === "error" ? (
                <>
                  <FiAlertCircle className="w-4 h-4 mr-1.5" />
                  {t("errors.configSaveFailed")}
                </>
              ) : (
                t("emailConfig.save")
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Utility function to get saved config
export const getSavedEmailConfig = (): EmailConfig | null => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
};
