const WARA = {
  bgPrimary: "#F6F6F6",
  bgCard: "#FFFFFF",
  bgElevated: "#EDEDED",
  accentGold: "#870401",
  accentTerracotta: "#B00504",
  textPrimary: "#1A1A1A",
  textSecondary: "#888888",
  success: "#22C55E",
  border: "#E0E0E0",
  overlay: "rgba(246, 246, 246, 0.92)",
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
