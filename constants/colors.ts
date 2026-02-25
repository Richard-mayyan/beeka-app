const WARA = {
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

export default {
  light: {
    text: WARA.textPrimary,
    background: WARA.bgPrimary,
    tint: WARA.accentGold,
    tabIconDefault: WARA.textSecondary,
    tabIconSelected: WARA.accentGold,
  },
  dark: {
    text: WARA.textPrimary,
    background: WARA.bgPrimary,
    tint: WARA.accentGold,
    tabIconDefault: WARA.textSecondary,
    tabIconSelected: WARA.accentGold,
  },
  wara: WARA,
};
