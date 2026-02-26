import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Switch,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import APP from "@/constants/app";
import { Ionicons } from "@expo/vector-icons";

const LANGUAGES = [
  { code: "fr", label: "Français" },
  { code: "moore", label: "Moore" },
  { code: "dioula", label: "Dioula" },
];

const createStyles = (C: WARAColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bgPrimary },
    header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
    headerTitle: { fontFamily: "Syne_700Bold", fontSize: 28, color: C.textPrimary },
    profileCard: {
      margin: 20, backgroundColor: C.bgCard, borderRadius: 20, padding: 20,
      borderWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center", gap: 16,
    },
    avatarText: { fontFamily: "Syne_700Bold", fontSize: 28, color: C.bgPrimary },
    profileName: { fontFamily: "Syne_700Bold", fontSize: 22, color: C.textPrimary },
    profilePhone: { fontFamily: "SpaceMono_400Regular", fontSize: 13, color: C.textSecondary },
    section: { paddingHorizontal: 20, paddingBottom: 20, gap: 12 },
    sectionTitle: {
      fontFamily: "Syne_700Bold", fontSize: 16, color: C.textSecondary,
      textTransform: "uppercase", letterSpacing: 0.8,
    },
    settingGroup: {
      backgroundColor: C.bgCard, borderRadius: 16,
      borderWidth: 1, borderColor: C.border, overflow: "hidden",
    },
    settingRow: {
      flexDirection: "row", alignItems: "center",
      paddingHorizontal: 16, paddingVertical: 14, gap: 14,
    },
    settingLabel: { fontFamily: "DMSans_500Medium", fontSize: 15, color: C.textPrimary },
    settingSubtitle: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary },
    settingDivider: { height: 1, backgroundColor: C.border, marginLeft: 70 },
    langPicker: { backgroundColor: C.bgElevated, borderTopWidth: 1, borderTopColor: C.border },
    langOption: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 70, paddingVertical: 12,
      borderBottomWidth: 1, borderBottomColor: C.border,
    },
    langText: { fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textSecondary },
    langTextActive: { color: C.accentGold, fontFamily: "DMSans_700Bold" },
    logoutBtn: {
      flexDirection: "row", alignItems: "center", gap: 10,
      backgroundColor: C.accentTerracotta + "15", borderRadius: 14, padding: 16,
      borderWidth: 1, borderColor: C.accentTerracotta + "30",
    },
    logoutText: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.accentTerracotta },
    versionText: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary, letterSpacing: 0.3 },
  });

function SettingRow({
  icon, iconColor, label, subtitle, onPress, rightContent, showChevron = true, index = 0, C, styles,
}: {
  icon: any; iconColor: string; label: string; subtitle?: string;
  onPress?: () => void; rightContent?: React.ReactNode;
  showChevron?: boolean; index?: number; C: WARAColors; styles: any;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.7 }]}
      >
        <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: iconColor + "20", alignItems: "center", justifyContent: "center" }}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.settingLabel}>{label}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
        {rightContent ?? (showChevron && <Ionicons name="chevron-forward" size={18} color={C.textSecondary} />)}
      </Pressable>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userName, userPhone, logout } = useUser();
  const { C, isDark, toggleTheme } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedLang, setSelectedLang] = useState("fr");
  const [showLangPicker, setShowLangPicker] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 + 84 : 0;

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Déconnexion", "Êtes-vous sûr de vouloir vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnecter",
        style: "destructive",
        onPress: async () => { await logout(); router.replace("/auth"); },
      },
    ]);
  };

  const sharedRowProps = { C, styles };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
      >
        <Animated.View entering={FadeInDown.springify()} style={styles.profileCard}>
          <View style={{ position: "relative" }}>
            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: C.accentGold, alignItems: "center", justifyContent: "center" }}>
              <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{
              position: "absolute", bottom: 0, right: 0, width: 24, height: 24,
              borderRadius: 12, backgroundColor: C.bgElevated,
              borderWidth: 1.5, borderColor: C.bgPrimary,
              alignItems: "center", justifyContent: "center",
            }}>
              <Ionicons name="camera" size={12} color={C.textPrimary} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profilePhone}>{userPhone || "+226 70 00 00 00"}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: C.accentGold + "15", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, alignSelf: "flex-start", marginTop: 4 }}>
              <Ionicons name="star" size={12} color={C.accentGold} />
              <Text style={{ fontFamily: "DMSans_700Bold", fontSize: 11, color: C.accentGold }}>{APP.memberLabel}</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mon compte</Text>
          <View style={styles.settingGroup}>
            <SettingRow {...sharedRowProps} icon="location-outline" iconColor={C.accentGold} label="Adresses sauvegardées" subtitle="2 adresses" index={0} />
            <View style={styles.settingDivider} />
            <SettingRow {...sharedRowProps} icon="card-outline" iconColor={C.accentTerracotta} label="Moyens de paiement" subtitle="Orange Money, Moov Money" index={1} />
            <View style={styles.settingDivider} />
            <SettingRow {...sharedRowProps} icon="gift-outline" iconColor={C.success} label="Parrainage" subtitle="Invitez vos amis, gagnez 500 FCFA" index={2} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apparence & Préférences</Text>
          <View style={styles.settingGroup}>
            <Animated.View entering={FadeInDown.delay(0).springify()}>
              <Pressable
                onPress={() => { toggleTheme(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.7 }]}
              >
                <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.accentGold + "20", alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name={isDark ? "moon" : "sunny"} size={20} color={C.accentGold} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.settingLabel}>Thème</Text>
                  <Text style={styles.settingSubtitle}>{isDark ? "Mode sombre" : "Mode clair"}</Text>
                </View>
                <View style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: C.bgElevated,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: C.border,
                  padding: 4,
                  gap: 2,
                }}>
                  <Pressable
                    onPress={() => { if (isDark) { toggleTheme(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } }}
                    style={[{
                      width: 36, height: 28, borderRadius: 16,
                      alignItems: "center", justifyContent: "center",
                    }, !isDark && { backgroundColor: C.accentGold }]}
                  >
                    <Ionicons name="sunny" size={16} color={!isDark ? C.bgPrimary : C.textSecondary} />
                  </Pressable>
                  <Pressable
                    onPress={() => { if (!isDark) { toggleTheme(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } }}
                    style={[{
                      width: 36, height: 28, borderRadius: 16,
                      alignItems: "center", justifyContent: "center",
                    }, isDark && { backgroundColor: C.accentGold }]}
                  >
                    <Ionicons name="moon" size={16} color={isDark ? C.bgPrimary : C.textSecondary} />
                  </Pressable>
                </View>
              </Pressable>
            </Animated.View>

            <View style={styles.settingDivider} />

            <SettingRow
              {...sharedRowProps}
              icon="notifications-outline" iconColor="#6B9EFF"
              label="Notifications" showChevron={false} index={1}
              rightContent={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={(val) => { setNotificationsEnabled(val); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  trackColor={{ false: C.border, true: C.accentGold + "80" }}
                  thumbColor={notificationsEnabled ? C.accentGold : C.textSecondary}
                />
              }
            />
            <View style={styles.settingDivider} />
            <Pressable
              onPress={() => setShowLangPicker(!showLangPicker)}
              style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.7 }]}
            >
              <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.accentGold + "20", alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="language-outline" size={20} color={C.accentGold} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.settingLabel}>Langue</Text>
                <Text style={styles.settingSubtitle}>{LANGUAGES.find((l) => l.code === selectedLang)?.label}</Text>
              </View>
              <Ionicons name={showLangPicker ? "chevron-up" : "chevron-down"} size={18} color={C.textSecondary} />
            </Pressable>
            {showLangPicker && (
              <View style={styles.langPicker}>
                {LANGUAGES.map((lang) => (
                  <Pressable
                    key={lang.code}
                    onPress={() => { setSelectedLang(lang.code); setShowLangPicker(false); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    style={styles.langOption}
                  >
                    <Text style={[styles.langText, selectedLang === lang.code && styles.langTextActive]}>
                      {lang.label}
                    </Text>
                    {selectedLang === lang.code && <Ionicons name="checkmark" size={18} color={C.accentGold} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.settingGroup}>
            <SettingRow {...sharedRowProps} icon="help-circle-outline" iconColor={C.textSecondary} label="Aide & Support" index={0} />
            <View style={styles.settingDivider} />
            <SettingRow {...sharedRowProps} icon="document-text-outline" iconColor={C.textSecondary} label="Conditions d'utilisation" index={1} />
            <View style={styles.settingDivider} />
            <SettingRow {...sharedRowProps} icon="shield-outline" iconColor={C.textSecondary} label="Politique de confidentialité" index={2} />
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.8 }]}>
            <Ionicons name="log-out-outline" size={20} color={C.accentTerracotta} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </Pressable>
        </Animated.View>

        <View style={{ alignItems: "center", paddingBottom: 24 }}>
          <Text style={styles.versionText}>{APP.name} v{APP.version} · {APP.city}</Text>
        </View>
      </ScrollView>
    </View>
  );
}
