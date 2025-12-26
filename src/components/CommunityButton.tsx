/**
 * @file CommunityButton.tsx
 * @description Community button component
 */
import React from "react";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../hooks/useThemeContext";
import { HiOutlineUserGroup } from "react-icons/hi";

// Brand color
const BRAND_COLOR = "#1069FF";

const CommunityButton: React.FC = () => {
  const { t } = useTranslation();
  const { isDarkMode } = useThemeContext();

  return (
    <a
      href="https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=674n61ae-1678-44c4-8ca1-bfcceff79a47"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200"
      style={{
        backgroundColor: isDarkMode
          ? "rgba(16, 105, 255, 0.15)"
          : "rgba(16, 105, 255, 0.08)",
        color: BRAND_COLOR,
        border: `1px solid ${
          isDarkMode ? "rgba(16, 105, 255, 0.3)" : "rgba(16, 105, 255, 0.2)"
        }`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = BRAND_COLOR;
        e.currentTarget.style.color = "white";
        e.currentTarget.style.borderColor = BRAND_COLOR;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = isDarkMode
          ? "rgba(16, 105, 255, 0.15)"
          : "rgba(16, 105, 255, 0.08)";
        e.currentTarget.style.color = BRAND_COLOR;
        e.currentTarget.style.borderColor = isDarkMode
          ? "rgba(16, 105, 255, 0.3)"
          : "rgba(16, 105, 255, 0.2)";
      }}
      title={t("sponsor.viewDocs")}
    >
      <HiOutlineUserGroup className="w-3.5 h-3.5 mr-1.5" />
      {t("sponsor.officialDocs")}
    </a>
  );
};

export default CommunityButton;
