/**
 * @file Toast.tsx
 * @description Toast notification component for displaying status messages
 */
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { useThemeContext } from "../hooks/useThemeContext";
import { FiCheck, FiAlertCircle } from "react-icons/fi";

// Brand colors
const BRAND_COLOR = "#1069FF";

type ToastProps = {
  isOpen: boolean;
  type: "success" | "error" | "loading";
  message: string;
  onClose?: () => void;
  duration?: number;
};

export const Toast: React.FC<ToastProps> = ({
  isOpen,
  type,
  message,
  onClose,
  duration = 2000,
}) => {
  const { isDarkMode } = useThemeContext();

  useEffect(() => {
    if (isOpen && type !== "loading" && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, type, duration, onClose]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return <FiCheck className="w-5 h-5" />;
      case "error":
        return <FiAlertCircle className="w-5 h-5" />;
      case "loading":
        return (
          <div
            className="animate-spin rounded-full h-5 w-5 border-2 border-transparent"
            style={{
              borderTopColor: "currentColor",
              borderRightColor: "currentColor",
            }}
          />
        );
      default:
        return null;
    }
  };

  const getStyles = () => {
    switch (type) {
      case "success":
        return {
          backgroundColor: isDarkMode ? "#065F46" : "#D1FAE5",
          borderColor: isDarkMode ? "#10B981" : "#10B981",
          color: isDarkMode ? "#10B981" : "#065F46",
        };
      case "error":
        return {
          backgroundColor: isDarkMode ? "#7F1D1D" : "#FEE2E2",
          borderColor: isDarkMode ? "#EF4444" : "#EF4444",
          color: isDarkMode ? "#EF4444" : "#991B1B",
        };
      case "loading":
        return {
          backgroundColor: isDarkMode ? "#1E3A8A" : "#DBEAFE",
          borderColor: BRAND_COLOR,
          color: BRAND_COLOR,
        };
      default:
        return {};
    }
  };

  const styles = getStyles();

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Toast content */}
      <div
        className="flex items-center space-x-3 px-6 py-4 rounded-xl shadow-2xl pointer-events-auto transform transition-all duration-300"
        style={{
          backgroundColor: styles.backgroundColor,
          border: `1px solid ${styles.borderColor}`,
          color: styles.color,
          minWidth: "240px",
          maxWidth: "400px",
          boxShadow: isDarkMode
            ? "0 20px 60px rgba(0, 0, 0, 0.5)"
            : "0 20px 60px rgba(0, 0, 0, 0.2)",
        }}
      >
        <div className="flex-shrink-0">{getIcon()}</div>
        <p className="text-sm font-medium flex-1">{message}</p>
      </div>
    </div>,
    document.body
  );
};
