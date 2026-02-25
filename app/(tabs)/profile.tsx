import React, { useState } from "react";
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
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const LANGUAGES = [
  { code: "fr", label: "Français" },
  { code: "moore", label: "Moore" },
  { code: "dioula", label: "Dioula" },
];

function SettingRow({
  icon,
  iconColor,
  label,
  subtitle,
  onPress,
  rightContent,
  showChevron = true,
  index = 0,
}: {
  icon: any;
  iconColor: string;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  rightContent?: React.ReactNode;
  showChevron?: boolean;
  index?: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.7 }]}
      >
        <View style={[styles.settingIcon, { backgroundColor: iconColor + "20" }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingLabel}>{label}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
        {rightContent ?? (showChevron && (
          <Ionicons name="chevron-forward" size={18} color={Colors.wara.textSecondary} />
        ))}
      </Pressable>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userName, userPhone, logout } = useUser();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedLang, setSelectedLang] = useState("fr");
  const [showLangPicker, setShowLangPicker] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 + 84 : 0;

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Déconnecter",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/auth");
          },
        },
      ]
    );
  };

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
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Pressable style={styles.editAvatarBtn}>
              <Ionicons name="camera" size={16} color={Colors.wara.bgPrimary} />
            </Pressable>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profilePhone}>{userPhone || "+226 70 00 00 00"}</Text>
            <View style={styles.memberBadge}>
              <Ionicons name="star" size={12} color={Colors.wara.accentGold} />
              <Text style={styles.memberText}>Membre Deal-it</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mon compte</Text>
          <View style={styles.settingGroup}>
            <SettingRow
              icon="location-outline"
              iconColor={Colors.wara.accentGold}
              label="Adresses sauvegardées"
              subtitle="2 adresses"
              index={0}
            />
            <View style={styles.settingDivider} />
            <SettingRow
              icon="card-outline"
              iconColor={Colors.wara.accentTerracotta}
              label="Moyens de paiement"
              subtitle="Orange Money, Moov Money"
              index={1}
            />
            <View style={styles.settingDivider} />
            <SettingRow
              icon="gift-outline"
              iconColor={Colors.wara.success}
              label="Parrainage"
              subtitle="Invitez vos amis, gagnez 500 FCFA"
              index={2}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Préférences</Text>
          <View style={styles.settingGroup}>
            <SettingRow
              icon="notifications-outline"
              iconColor="#6B9EFF"
              label="Notifications"
              showChevron={false}
              index={0}
              rightContent={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={(val) => {
                    setNotificationsEnabled(val);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  trackColor={{ false: Colors.wara.border, true: Colors.wara.accentGold + "80" }}
                  thumbColor={notificationsEnabled ? Colors.wara.accentGold : Colors.wara.textSecondary}
                />
              }
            />
            <View style={styles.settingDivider} />
            <Pressable
              onPress={() => setShowLangPicker(!showLangPicker)}
              style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.settingIcon, { backgroundColor: Colors.wara.accentGold + "20" }]}>
                <Ionicons name="language-outline" size={20} color={Colors.wara.accentGold} />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Langue</Text>
                <Text style={styles.settingSubtitle}>
                  {LANGUAGES.find((l) => l.code === selectedLang)?.label}
                </Text>
              </View>
              <Ionicons
                name={showLangPicker ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.wara.textSecondary}
              />
            </Pressable>
            {showLangPicker && (
              <View style={styles.langPicker}>
                {LANGUAGES.map((lang) => (
                  <Pressable
                    key={lang.code}
                    onPress={() => {
                      setSelectedLang(lang.code);
                      setShowLangPicker(false);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={styles.langOption}
                  >
                    <Text style={[styles.langText, selectedLang === lang.code && styles.langTextActive]}>
                      {lang.label}
                    </Text>
                    {selectedLang === lang.code && (
                      <Ionicons name="checkmark" size={18} color={Colors.wara.accentGold} />
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.settingGroup}>
            <SettingRow
              icon="help-circle-outline"
              iconColor={Colors.wara.textSecondary}
              label="Aide & Support"
              index={0}
            />
            <View style={styles.settingDivider} />
            <SettingRow
              icon="document-text-outline"
              iconColor={Colors.wara.textSecondary}
              label="Conditions d'utilisation"
              index={1}
            />
            <View style={styles.settingDivider} />
            <SettingRow
              icon="shield-outline"
              iconColor={Colors.wara.textSecondary}
              label="Politique de confidentialité"
              index={2}
            />
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.wara.accentTerracotta} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </Pressable>
        </Animated.View>

        <View style={styles.versionRow}>
          <Text style={styles.versionText}>WARA v1.0.0 · Ouagadougou, Burkina Faso</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
  },
  headerTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 28,
    color: Colors.wara.textPrimary,
  },
  profileCard: {
    margin: 20,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.wara.accentGold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Syne_700Bold",
    fontSize: 28,
    color: Colors.wara.bgPrimary,
  },
  editAvatarBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.wara.bgElevated,
    borderWidth: 1.5,
    borderColor: Colors.wara.bgPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    fontFamily: "Syne_700Bold",
    fontSize: 22,
    color: Colors.wara.textPrimary,
  },
  profilePhone: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.wara.accentGold + "15",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  memberText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 11,
    color: Colors.wara.accentGold,
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  settingGroup: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  settingSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
  },
  settingDivider: {
    height: 1,
    backgroundColor: Colors.wara.border,
    marginLeft: 70,
  },
  langPicker: {
    backgroundColor: Colors.wara.bgElevated,
    borderTopWidth: 1,
    borderTopColor: Colors.wara.border,
  },
  langOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 70,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
  },
  langText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textSecondary,
  },
  langTextActive: {
    color: Colors.wara.accentGold,
    fontFamily: "DMSans_700Bold",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.wara.accentTerracotta + "15",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.wara.accentTerracotta + "30",
  },
  logoutText: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.accentTerracotta,
  },
  versionRow: {
    alignItems: "center",
    paddingBottom: 24,
  },
  versionText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
    letterSpacing: 0.3,
  },
});
