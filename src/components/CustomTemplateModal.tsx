/**
 * @file CustomTemplateModal.tsx
 * @description Custom template creation/editing modal
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import {
  FiX,
  FiSave,
  FiTrash2,
  FiBold,
  FiItalic,
  FiUnderline,
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiLink,
  FiCheck,
  FiList,
} from "react-icons/fi";
import { RiStrikethrough } from "react-icons/ri";
import {
  createUserCustomTemplate,
  updateUserCustomTemplate,
  deleteUserCustomTemplate,
  type UserCustomTemplate,
} from "../services/templateStorage";

// Brand colors
const BRAND_COLOR = "#1069FF";
const BRAND_COLOR_HOVER = "#0052D9";

type CustomTemplateModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (templateId: string) => void;
  template?: UserCustomTemplate | null;
  initialSubject?: string;
  initialContent?: string;
};

export const CustomTemplateModal: React.FC<CustomTemplateModalProps> = ({
  isOpen,
  onClose,
  onSave,
  template,
  initialSubject = "",
  initialContent = "",
}) => {
  const { t } = useTranslation();
  const { isDarkMode } = useThemeContext();

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "success" | "error"
  >("idle");
  const editorRef = useRef<HTMLDivElement>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  // Initialize form
  useEffect(() => {
    if (isOpen) {
      if (template) {
        // When editing, prefer current content if provided, otherwise use saved content
        setName(template.name);
        setSubject(
          initialSubject && initialSubject.trim()
            ? initialSubject
            : template.subject
        );
        const contentValue =
          initialContent && initialContent.trim()
            ? initialContent
            : template.content;
        setContent(contentValue);
        // Set editor content
        if (editorRef.current) {
          editorRef.current.innerHTML = contentValue;
        }
      } else {
        // When creating new, use current content
        setName("");
        setSubject(initialSubject || "");
        const contentValue = initialContent || "";
        setContent(contentValue);
        // Set editor content
        if (editorRef.current) {
          editorRef.current.innerHTML = contentValue;
        }
      }
      setSaveStatus("idle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, template]);

  // Handle editor content change
  const handleEditorInput = useCallback(() => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  }, []);

  // Check active formats
  const checkActiveFormats = () => {
    const formats = new Set<string>();
    if (document.queryCommandState("bold")) formats.add("bold");
    if (document.queryCommandState("italic")) formats.add("italic");
    if (document.queryCommandState("underline")) formats.add("underline");
    if (document.queryCommandState("strikeThrough"))
      formats.add("strikeThrough");
    if (document.queryCommandState("justifyLeft")) formats.add("justifyLeft");
    if (document.queryCommandState("justifyCenter"))
      formats.add("justifyCenter");
    if (document.queryCommandState("justifyRight")) formats.add("justifyRight");
    // Check if current selection is in a list
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const listElement =
        container.nodeType === Node.TEXT_NODE
          ? container.parentElement?.closest("ul, ol")
          : (container as Element)?.closest("ul, ol");
      if (listElement) {
        if (listElement.tagName === "UL") {
          formats.add("unorderedList");
        } else if (listElement.tagName === "OL") {
          formats.add("orderedList");
        }
      }
    }
    setActiveFormats(formats);
  };

  // Execute format command
  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleEditorInput();
    checkActiveFormats();
  };

  // Handle link insertion
  const handleInsertLink = () => {
    if (linkUrl) {
      execCommand("createLink", linkUrl);
      setLinkUrl("");
      setShowLinkInput(false);
    }
  };

  // Toolbar button component
  const ToolbarButton: React.FC<{
    onClick: () => void;
    title: string;
    isActive?: boolean;
    children: React.ReactNode;
  }> = ({ onClick, title, isActive = false, children }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-md flex items-center justify-center transition-all duration-150"
      style={{
        backgroundColor: isActive
          ? isDarkMode
            ? "rgba(16, 105, 255, 0.2)"
            : "rgba(16, 105, 255, 0.1)"
          : "transparent",
        color: isActive ? BRAND_COLOR : isDarkMode ? "#9ca3af" : "#6b7280",
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = isDarkMode
            ? "rgba(255,255,255,0.08)"
            : "rgba(0,0,0,0.05)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = "transparent";
        }
      }}
    >
      {children}
    </button>
  );

  const handleSave = () => {
    if (!name.trim()) {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 2000);
      return;
    }

    // Get current content from editor
    const currentContent = editorRef.current?.innerHTML || content;

    setSaveStatus("saving");
    try {
      if (template) {
        // Update existing template
        const success = updateUserCustomTemplate(
          template.id,
          name.trim(),
          subject,
          currentContent
        );
        if (success) {
          setSaveStatus("success");
          setTimeout(() => {
            onSave(template.id);
            onClose();
          }, 500);
        } else {
          setSaveStatus("error");
          setTimeout(() => setSaveStatus("idle"), 2000);
        }
      } else {
        // Create new template
        const newTemplate = createUserCustomTemplate(
          name.trim(),
          subject,
          currentContent
        );
        setSaveStatus("success");
        setTimeout(() => {
          onSave(newTemplate.id);
          onClose();
        }, 500);
      }
    } catch (error) {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  const handleDelete = () => {
    if (!template) return;
    if (window.confirm(t("email.confirmDeleteTemplate"))) {
      deleteUserCustomTemplate(template.id);
      onClose();
    }
  };

  if (!isOpen) return null;

  const isValid = name.trim().length > 0;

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
        className="relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 my-auto flex flex-col"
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
          className="px-5 py-4 flex items-center justify-between"
          style={{
            borderBottom: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"
            }`,
          }}
        >
          <div className="flex items-center">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg mr-3"
              style={{
                backgroundColor: isDarkMode
                  ? "rgba(16, 105, 255, 0.2)"
                  : "rgba(16, 105, 255, 0.1)",
              }}
            >
              <FiSave className="w-4 h-4" style={{ color: BRAND_COLOR }} />
            </div>
            <h2
              className={`text-base font-semibold ${
                isDarkMode ? "text-gray-100" : "text-gray-900"
              }`}
            >
              {template
                ? t("email.saveCustomTemplate")
                : t("email.newCustomTemplate")}
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            {template && (
              <button
                onClick={handleDelete}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: isDarkMode
                    ? "rgba(239, 68, 68, 0.1)"
                    : "rgba(239, 68, 68, 0.08)",
                  color: "#EF4444",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDarkMode
                    ? "rgba(239, 68, 68, 0.2)"
                    : "rgba(239, 68, 68, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isDarkMode
                    ? "rgba(239, 68, 68, 0.1)"
                    : "rgba(239, 68, 68, 0.08)";
                }}
                title={t("email.deleteTemplate")}
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            )}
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
        </div>

        {/* Content */}
        <div
          className="px-5 py-4 space-y-4 overflow-y-auto flex-1"
          style={{ maxHeight: "calc(100vh - 200px)" }}
        >
          {/* Template Name */}
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {t("email.templateName")}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("email.templateNamePlaceholder")}
              className={`w-full px-3 py-2 text-sm rounded-lg outline-none transition-all ${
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

          {/* Subject */}
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {t("email.subject")}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t("email.subjectPlaceholder")}
              className={`w-full px-3 py-2 text-sm rounded-lg outline-none transition-all ${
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

          {/* Content Editor */}
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {t("email.contentPlaceholder")}
            </label>
            <div
              className="rounded-lg overflow-hidden"
              style={{
                border: `1px solid ${
                  isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"
                }`,
                backgroundColor: isDarkMode ? "#374151" : "#f9fafb",
              }}
            >
              {/* Editor Toolbar */}
              <div
                className="px-3 py-2 flex items-center"
                style={{
                  borderBottom: `1px solid ${
                    isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
                  }`,
                  backgroundColor: isDarkMode
                    ? "rgba(255,255,255,0.02)"
                    : "rgba(0,0,0,0.01)",
                }}
              >
                <div className="flex items-center space-x-0.5">
                  <ToolbarButton
                    onClick={() => execCommand("bold")}
                    title={t("editor.bold")}
                    isActive={activeFormats.has("bold")}
                  >
                    <FiBold className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("italic")}
                    title={t("editor.italic")}
                    isActive={activeFormats.has("italic")}
                  >
                    <FiItalic className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("underline")}
                    title={t("editor.underline")}
                    isActive={activeFormats.has("underline")}
                  >
                    <FiUnderline className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("strikeThrough")}
                    title={t("editor.strikethrough")}
                    isActive={activeFormats.has("strikeThrough")}
                  >
                    <RiStrikethrough className="w-4 h-4" />
                  </ToolbarButton>
                </div>

                <div
                  className="w-px h-5 mx-2"
                  style={{
                    backgroundColor: isDarkMode
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(0,0,0,0.08)",
                  }}
                />

                <div className="flex items-center space-x-0.5">
                  <ToolbarButton
                    onClick={() => execCommand("justifyLeft")}
                    title={t("editor.alignLeft")}
                    isActive={activeFormats.has("justifyLeft")}
                  >
                    <FiAlignLeft className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("justifyCenter")}
                    title={t("editor.alignCenter")}
                    isActive={activeFormats.has("justifyCenter")}
                  >
                    <FiAlignCenter className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("justifyRight")}
                    title={t("editor.alignRight")}
                    isActive={activeFormats.has("justifyRight")}
                  >
                    <FiAlignRight className="w-4 h-4" />
                  </ToolbarButton>
                </div>

                <div
                  className="w-px h-5 mx-2"
                  style={{
                    backgroundColor: isDarkMode
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(0,0,0,0.08)",
                  }}
                />

                <div className="flex items-center space-x-0.5">
                  <ToolbarButton
                    onClick={() => execCommand("insertUnorderedList")}
                    title={t("editor.unorderedList")}
                    isActive={activeFormats.has("unorderedList")}
                  >
                    <FiList className="w-4 h-4" />
                  </ToolbarButton>
                  <ToolbarButton
                    onClick={() => execCommand("insertOrderedList")}
                    title={t("editor.orderedList")}
                    isActive={activeFormats.has("orderedList")}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ color: "inherit" }}
                    >
                      <g>
                        <text
                          x="0"
                          y="5.5"
                          fontSize="7"
                          fontWeight="500"
                          fill="currentColor"
                          style={{
                            fontFamily: "system-ui, -apple-system, sans-serif",
                          }}
                        >
                          1.
                        </text>
                        <line
                          x1="5.5"
                          y1="4.5"
                          x2="15"
                          y2="4.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </g>
                      <g>
                        <text
                          x="0"
                          y="9.5"
                          fontSize="7"
                          fontWeight="500"
                          fill="currentColor"
                          style={{
                            fontFamily: "system-ui, -apple-system, sans-serif",
                          }}
                        >
                          2.
                        </text>
                        <line
                          x1="5.5"
                          y1="8.5"
                          x2="15"
                          y2="8.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </g>
                      <g>
                        <text
                          x="0"
                          y="13.5"
                          fontSize="7"
                          fontWeight="500"
                          fill="currentColor"
                          style={{
                            fontFamily: "system-ui, -apple-system, sans-serif",
                          }}
                        >
                          3.
                        </text>
                        <line
                          x1="5.5"
                          y1="12.5"
                          x2="15"
                          y2="12.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </g>
                    </svg>
                  </ToolbarButton>
                </div>

                <div
                  className="w-px h-5 mx-2"
                  style={{
                    backgroundColor: isDarkMode
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(0,0,0,0.08)",
                  }}
                />

                {/* Link button with input */}
                <div className="relative">
                  <ToolbarButton
                    onClick={() => setShowLinkInput(!showLinkInput)}
                    title={t("editor.link")}
                    isActive={showLinkInput}
                  >
                    <FiLink className="w-4 h-4" />
                  </ToolbarButton>

                  {showLinkInput && (
                    <div
                      className="absolute top-full left-0 mt-2 p-2 rounded-lg shadow-xl z-10 flex items-center space-x-2"
                      style={{
                        backgroundColor: isDarkMode ? "#374151" : "white",
                        border: `1px solid ${
                          isDarkMode
                            ? "rgba(255,255,255,0.1)"
                            : "rgba(0,0,0,0.1)"
                        }`,
                        boxShadow: isDarkMode
                          ? "0 10px 40px rgba(0,0,0,0.5)"
                          : "0 10px 40px rgba(0,0,0,0.12)",
                      }}
                    >
                      <input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        placeholder="https://"
                        className={`w-48 px-3 py-1.5 text-sm rounded-md outline-none transition-all ${
                          isDarkMode
                            ? "bg-gray-600 text-gray-100 placeholder-gray-400 focus:ring-2"
                            : "bg-gray-100 text-gray-900 placeholder-gray-500 focus:ring-2"
                        }`}
                        style={{
                          boxShadow: `0 0 0 0px ${BRAND_COLOR}`,
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.boxShadow = `0 0 0 2px ${BRAND_COLOR}40`;
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.boxShadow = "none";
                        }}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleInsertLink()
                        }
                        autoFocus
                      />
                      <button
                        onClick={handleInsertLink}
                        className="w-8 h-8 rounded-md flex items-center justify-center text-white transition-all duration-200"
                        style={{
                          backgroundColor: BRAND_COLOR,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            BRAND_COLOR_HOVER;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = BRAND_COLOR;
                        }}
                      >
                        <FiCheck className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Editor */}
              <div
                className="relative"
                style={{
                  minHeight: "200px",
                  maxHeight: "400px",
                  overflowY: "auto",
                }}
              >
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={handleEditorInput}
                  onSelect={checkActiveFormats}
                  onKeyUp={checkActiveFormats}
                  onClick={checkActiveFormats}
                  data-placeholder={t("email.contentPlaceholder")}
                  className={`min-h-[200px] p-4 outline-none text-sm ${
                    isDarkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                  style={{
                    lineHeight: "1.75",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Editor styles */}
          <style>{`
            [contenteditable]:empty:before {
              content: attr(data-placeholder);
              color: ${isDarkMode ? "#4b5563" : "#9ca3af"};
              pointer-events: none;
            }
            [contenteditable] a {
              color: ${BRAND_COLOR};
              text-decoration: underline;
              text-underline-offset: 2px;
            }
            [contenteditable] a:hover {
              color: ${BRAND_COLOR_HOVER};
            }
            [contenteditable] p {
              margin: 0 0 0.5em 0;
            }
            [contenteditable] ul,
            [contenteditable] ol {
              margin: 0.5em 0;
              padding-left: 1.5em;
            }
            [contenteditable] ul {
              list-style-type: disc;
            }
            [contenteditable] ol {
              list-style-type: decimal;
            }
            [contenteditable] li {
              margin: 0.25em 0;
              line-height: 1.6;
            }
            [contenteditable] ul li::marker {
              color: ${isDarkMode ? "#d1d5db" : "#000000"};
            }
            [contenteditable] ol li::marker {
              color: ${isDarkMode ? "#d1d5db" : "#000000"};
              font-weight: 500;
            }
            [contenteditable]:focus {
              outline: none;
            }
          `}</style>
        </div>

        {/* Footer */}
        <div
          className="px-5 py-4 flex items-center justify-end space-x-3"
          style={{
            borderTop: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"
            }`,
          }}
        >
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
            style={{
              backgroundColor: isDarkMode
                ? "rgba(255,255,255,0.05)"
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
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)";
            }}
          >
            {t("emailConfig.cancel")}
          </button>
          <button
            onClick={handleSave}
            disabled={!isValid || saveStatus === "saving"}
            className="px-4 py-2 text-sm font-medium rounded-lg text-white transition-all duration-200 flex items-center"
            style={{
              backgroundColor:
                saveStatus === "success"
                  ? "#10B981"
                  : saveStatus === "error"
                  ? "#EF4444"
                  : isValid
                  ? BRAND_COLOR
                  : isDarkMode
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(0,0,0,0.08)",
              color:
                saveStatus === "success" || saveStatus === "error"
                  ? "white"
                  : isValid
                  ? "white"
                  : isDarkMode
                  ? "#6b7280"
                  : "#9ca3af",
              cursor:
                isValid && saveStatus !== "saving" ? "pointer" : "not-allowed",
            }}
            onMouseEnter={(e) => {
              if (isValid && saveStatus !== "saving" && saveStatus === "idle") {
                e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
              }
            }}
            onMouseLeave={(e) => {
              if (isValid && saveStatus === "idle") {
                e.currentTarget.style.backgroundColor = BRAND_COLOR;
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
                {t("email.saving")}
              </>
            ) : saveStatus === "success" ? (
              <>
                <FiSave className="w-4 h-4 mr-2" />
                {t("email.templateSaved")}
              </>
            ) : (
              <>
                <FiSave className="w-4 h-4 mr-2" />
                {t("email.saveCustomTemplate")}
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
