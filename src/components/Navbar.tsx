/**
 * @file Navbar.tsx
 * @description Navigation bar component for email assistant
 */
import React from "react";
import {
  IoChevronBack,
  IoChevronForward,
  IoMailOutline,
} from "react-icons/io5";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import logo from "../assets/logo.svg";
import logoEn from "../assets/logo_en.svg";
import logoWhite from "../assets/logo_white.svg";
import logoEnWhite from "../assets/logo_en_white.svg";
import CommunityButton from "./CommunityButton";
import type { EmailFieldInfo } from "../services/larkBase";

type NavbarProps = {
  recordIdsLength: number;
  currentIndex?: number;
  onSwitchRecord: (direction: "prev" | "next") => void;
  emailInfo: EmailFieldInfo | null;
};

// Brand color
const BRAND_COLOR = "#1069FF";
const BRAND_COLOR_HOVER = "#0052D9";

export const Navbar: React.FC<NavbarProps> = ({
  recordIdsLength,
  currentIndex = -1,
  onSwitchRecord,
  emailInfo,
}) => {
  const { i18n, t } = useTranslation();
  const { isDarkMode } = useThemeContext();

  // Select logo based on language and theme
  const currentLogo = (() => {
    const isEnglish = i18n.language === "en" || i18n.language === "jp";
    if (isDarkMode) {
      return isEnglish ? logoEnWhite : logoWhite;
    } else {
      return isEnglish ? logoEn : logo;
    }
  })();

  // Calculate navigation state
  const hasRecords = recordIdsLength > 0;
  const isFirstRecord = currentIndex === 0;
  const isLastRecord = currentIndex === recordIdsLength - 1;
  const canGoPrev = hasRecords && !isFirstRecord;
  const canGoNext = hasRecords && !isLastRecord;

  return (
    <div
      className={`w-full ${
        isDarkMode
          ? "bg-gray-800/95 backdrop-blur-sm"
          : "bg-white/95 backdrop-blur-sm"
      }`}
      style={{
        borderBottom: `1px solid ${
          isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"
        }`,
      }}
    >
      {/* Top bar with logo */}
      <nav className="px-4 py-2.5">
        <div className="flex items-center justify-between max-w-full">
          <div className="flex items-center space-x-3 flex-shrink-0">
            <img src={currentLogo} alt="Logo" className="h-7 w-auto" />
          </div>
          <div className="flex-shrink-0">
            <CommunityButton />
          </div>
        </div>
      </nav>

      {/* Recipient row */}
      <div
        className={`flex justify-between items-center px-4 py-3 ${
          isDarkMode ? "bg-gray-800/50" : "bg-gray-50/80"
        }`}
      >
        <div className="flex items-center flex-1 min-w-0 pr-4">
          <div
            className={`flex items-center justify-center w-7 h-7 rounded-full mr-3 flex-shrink-0 ${
              emailInfo
                ? isDarkMode
                  ? "bg-blue-500/20"
                  : "bg-blue-50"
                : isDarkMode
                ? "bg-gray-700"
                : "bg-gray-100"
            }`}
          >
            <IoMailOutline
              className="w-4 h-4"
              style={{
                color: emailInfo
                  ? BRAND_COLOR
                  : isDarkMode
                  ? "#6b7280"
                  : "#9ca3af",
              }}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className={`text-xs mb-0.5 ${
                isDarkMode ? "text-gray-500" : "text-gray-400"
              }`}
            >
              {t("navbar.to")}
            </span>
            {emailInfo ? (
              <div className="flex items-center min-w-0">
                <span
                  className="text-sm font-medium truncate"
                  style={{ color: BRAND_COLOR }}
                >
                  {emailInfo.email}
                </span>
                {currentIndex > -1 && (
                  <span
                    className={`text-xs ml-2 px-1.5 py-0.5 rounded flex-shrink-0 ${
                      isDarkMode
                        ? "bg-gray-700 text-gray-400"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {currentIndex + 1}/{recordIdsLength}
                  </span>
                )}
              </div>
            ) : (
              <span
                className={`text-sm ${
                  isDarkMode ? "text-gray-500" : "text-gray-400"
                }`}
              >
                {t("navbar.selectEmail")}
              </span>
            )}
          </div>
        </div>

        {/* Prev/Next Buttons */}
        <div className="flex items-center space-x-1.5 flex-shrink-0">
          <button
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{
              backgroundColor: canGoPrev
                ? BRAND_COLOR
                : isDarkMode
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)",
              color: canGoPrev ? "white" : isDarkMode ? "#4b5563" : "#d1d5db",
              cursor: canGoPrev ? "pointer" : "not-allowed",
              boxShadow: canGoPrev
                ? "0 2px 8px rgba(16, 105, 255, 0.25)"
                : "none",
            }}
            onMouseEnter={(e) => {
              if (canGoPrev) {
                e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
                e.currentTarget.style.transform = "translateY(-1px)";
              }
            }}
            onMouseLeave={(e) => {
              if (canGoPrev) {
                e.currentTarget.style.backgroundColor = BRAND_COLOR;
                e.currentTarget.style.transform = "translateY(0)";
              }
            }}
            onClick={() => canGoPrev && onSwitchRecord("prev")}
            disabled={!canGoPrev}
            title={t("navbar.prevRecord")}
          >
            <IoChevronBack className="text-base" />
          </button>
          <button
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{
              backgroundColor: canGoNext
                ? BRAND_COLOR
                : isDarkMode
                ? "rgba(255,255,255,0.05)"
                : "rgba(0,0,0,0.04)",
              color: canGoNext ? "white" : isDarkMode ? "#4b5563" : "#d1d5db",
              cursor: canGoNext ? "pointer" : "not-allowed",
              boxShadow: canGoNext
                ? "0 2px 8px rgba(16, 105, 255, 0.25)"
                : "none",
            }}
            onMouseEnter={(e) => {
              if (canGoNext) {
                e.currentTarget.style.backgroundColor = BRAND_COLOR_HOVER;
                e.currentTarget.style.transform = "translateY(-1px)";
              }
            }}
            onMouseLeave={(e) => {
              if (canGoNext) {
                e.currentTarget.style.backgroundColor = BRAND_COLOR;
                e.currentTarget.style.transform = "translateY(0)";
              }
            }}
            onClick={() => canGoNext && onSwitchRecord("next")}
            disabled={!canGoNext}
            title={t("navbar.nextRecord")}
          >
            <IoChevronForward className="text-base" />
          </button>
        </div>
      </div>
    </div>
  );
};
