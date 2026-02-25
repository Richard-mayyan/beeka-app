export const WARA_DARK = {
  bgPrimary: "#0F1A14",
  bgCard: "#1A2E1F",
  bgElevated: "#243329",
  accentGold: "#F5A623",
  accentTerracotta: "#E8593A",
  textPrimary: "#F5F0E8",
  textSecondary: "#9BA89E",
  success: "#4CAF7D",
  border: "#2D4035",
  overlay: "rgba(15, 26, 20, 0.85)",
};

export const WARA_LIGHT = {
  bgPrimary: "#F7F3EE",
  bgCard: "#EDE8DF",
  bgElevated: "#E4DDD4",
  accentGold: "#C8831A",
  accentTerracotta: "#C44A2A",
  textPrimary: "#1A2E1F",
  textSecondary: "#6B7E74",
  success: "#2A8055",
  border: "#D5CDBE",
  overlay: "rgba(247, 243, 238, 0.85)",
};

export type WARAColors = typeof WARA_DARK;

export default {
  light: {
    text: WARA_LIGHT.textPrimary,
    background: WARA_LIGHT.bgPrimary,
    tint: WARA_LIGHT.accentGold,
    tabIconDefault: WARA_LIGHT.textSecondary,
    tabIconSelected: WARA_LIGHT.accentGold,
  },
  dark: {
    text: WARA_DARK.textPrimary,
    background: WARA_DARK.bgPrimary,
    tint: WARA_DARK.accentGold,
    tabIconDefault: WARA_DARK.textSecondary,
    tabIconSelected: WARA_DARK.accentGold,
  },
  wara: WARA_DARK,
};
