const WARA = {
  bgPrimary: "#080808",
  bgCard: "#111111",
  bgElevated: "#1A1A1A",
  accentGold: "#870401",
  accentTerracotta: "#B00504",
  textPrimary: "#FFFFFF",
  textSecondary: "#777777",
  success: "#22C55E",
  border: "#222222",
  overlay: "rgba(8, 8, 8, 0.88)",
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
