/**
 * @file template.ts
 * @description Theme related type definitions
 */

export const ThemeModeType = {
  LIGHT: "LIGHT",
  DARK: "DARK",
  AUTO: "AUTO",
} as const;

export type ThemeModeType = (typeof ThemeModeType)[keyof typeof ThemeModeType];

export interface ThemeContextType {
  theme: ThemeModeType;
  isDarkMode: boolean;
}

export interface ThemeModeCtx {
  theme: ThemeModeType;
}

export interface IEventCbCtx<T = unknown> {
  data: T;
}
