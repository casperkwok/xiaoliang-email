/**
 * @file EmailComposer.tsx
 * @description Email composer component with subject and rich text editor
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import {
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

// Brand colors
const BRAND_COLOR = "#1069FF";
const BRAND_COLOR_HOVER = "#0052D9";

type EmailComposerProps = {
  subject: string;
  content: string;
  onSubjectChange: (subject: string) => void;
  onContentChange: (content: string) => void;
  loading?: boolean;
};

export const EmailComposer: React.FC<EmailComposerProps> = ({
  subject,
  content,
  onSubjectChange,
  onContentChange,
  loading = false,
}) => {
  const { t } = useTranslation();
  const { isDarkMode } = useThemeContext();
  const editorRef = useRef<HTMLDivElement>(null);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);

  // Handle content change
  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
  }, [onContentChange]);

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
    handleInput();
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

  return (
    <div
      className={`h-full w-full flex flex-col relative ${
        isDarkMode ? "bg-gray-900" : "bg-white"
      }`}
    >
      {/* Loading overlay - don't unmount the editor */}
      {loading && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center"
          style={{
            backgroundColor: isDarkMode
              ? "rgba(17, 24, 39, 0.8)"
              : "rgba(255, 255, 255, 0.8)",
          }}
        >
          <div className="text-center">
            <div
              className="animate-spin rounded-full h-8 w-8 border-2 border-transparent mx-auto mb-3"
              style={{
                borderTopColor: BRAND_COLOR,
                borderRightColor: BRAND_COLOR,
              }}
            />
            <p
              className={`text-sm ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {t("common.loading")}
            </p>
          </div>
        </div>
      )}
      {/* Subject Input */}
      <div
        className="px-4 py-3"
        style={{
          borderBottom: `1px solid ${
            isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"
          }`,
        }}
      >
        <div className="flex items-center">
          <span
            className={`text-sm mr-3 flex-shrink-0 ${
              isDarkMode ? "text-gray-500" : "text-gray-400"
            }`}
          >
            {t("email.subject")}
          </span>
          <input
            type="text"
            value={subject}
            onChange={(e) => onSubjectChange(e.target.value)}
            placeholder={t("email.subjectPlaceholder")}
            className={`flex-1 text-base font-medium outline-none ${
              isDarkMode
                ? "bg-transparent text-gray-100 placeholder-gray-600"
                : "bg-transparent text-gray-900 placeholder-gray-400"
            }`}
          />
        </div>
      </div>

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
                  isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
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
                onKeyDown={(e) => e.key === "Enter" && handleInsertLink()}
                autoFocus
              />
              <button
                onClick={handleInsertLink}
                className="w-8 h-8 rounded-md flex items-center justify-center text-white transition-all duration-200"
                style={{
                  backgroundColor: BRAND_COLOR,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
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
      <div className="flex-1 overflow-auto">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onSelect={checkActiveFormats}
          onKeyUp={checkActiveFormats}
          onClick={checkActiveFormats}
          data-placeholder={t("email.contentPlaceholder")}
          className={`min-h-full p-4 outline-none text-sm ${
            isDarkMode ? "text-gray-200" : "text-gray-700"
          }`}
          style={{
            lineHeight: "1.75",
          }}
        />
      </div>

      {/* Placeholder and link styling */}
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
  );
};
