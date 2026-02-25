import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import { LIVREURS, formatFCFA, Livreur } from "@/src/data/mock";
import { Ionicons } from "@expo/vector-icons";

const PACKAGE_TYPES = [
  { id: "small", label: "Petit colis", desc: "< 5 kg", icon: "cube-outline" as const, price: 1000 },
  { id: "medium", label: "Moyen colis", desc: "5-15 kg", icon: "archive-outline" as const, price: 1500 },
  { id: "large", label: "Grand colis", desc: "> 15 kg", icon: "boat-outline" as const, price: 2500 },
  { id: "moto", label: "Moto-taxi", desc: "Personne", icon: "person-outline" as const, price: 500 },
];

const createStyles = (C: WARAColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bgPrimary },
    header: {
      paddingHorizontal: 20, paddingBottom: 20,
      borderBottomWidth: 1, borderBottomColor: C.border, gap: 4,
    },
    headerTitle: { fontFamily: "Syne_700Bold", fontSize: 28, color: C.textPrimary },
    headerSubtitle: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary },
    section: { padding: 20, borderBottomWidth: 1, borderBottomColor: C.border, gap: 16 },
    sectionTitle: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textPrimary },
    routeInputs: {
      flex: 1, backgroundColor: C.bgCard, borderRadius: 16,
      borderWidth: 1, borderColor: C.border, overflow: "hidden",
    },
    inputLabel: { fontFamily: "Syne_700Bold", fontSize: 11, color: C.accentGold, width: 20, letterSpacing: 0.5 },
    routeInput: { flex: 1, fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textPrimary },
    routeDivider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
    packageType: {
      width: "46%", backgroundColor: C.bgCard, borderRadius: 16,
      padding: 14, borderWidth: 1.5, borderColor: C.border,
      alignItems: "flex-start", gap: 8,
    },
    packageLabel: { fontFamily: "Syne_600SemiBold", fontSize: 14, color: C.textSecondary },
    packageDesc: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary },
    priceCard: {
      borderRadius: 16, borderWidth: 1, borderColor: C.border,
      padding: 16, gap: 12, overflow: "hidden",
    },
    priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    priceLabel: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary },
    priceValue: { fontFamily: "DMSans_500Medium", fontSize: 14, color: C.textPrimary },
    priceTotalLabel: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.textPrimary },
    priceTotalValue: { fontFamily: "SpaceMono_400Regular", fontSize: 18, color: C.accentGold },
    matchCard: {
      backgroundColor: C.bgCard, borderRadius: 20, padding: 20,
      borderWidth: 1, borderColor: C.success + "60", gap: 16,
    },
    matchName: { fontFamily: "Syne_600SemiBold", fontSize: 16, color: C.textPrimary },
    matchAvatar: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: C.bgElevated, alignItems: "center", justifyContent: "center",
      borderWidth: 1, borderColor: C.border,
    },
    ctaContainer: {
      position: "absolute", bottom: 0, left: 0, right: 0,
      paddingHorizontal: 20, paddingTop: 16,
      backgroundColor: C.bgPrimary,
      borderTopWidth: 1, borderTopColor: C.border,
    },
    searchBtn: {
      height: 56, borderRadius: 16,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    },
    searchBtnText: { fontFamily: "Syne_700Bold", fontSize: 17 },
  });

function LivreurMatchCard({ livreur, onClose, C, styles }: { livreur: Livreur; onClose: () => void; C: WARAColors; styles: any }) {
  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.matchCard}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Ionicons name="checkmark-circle" size={20} color={C.success} />
        <Text style={{ fontFamily: "Syne_700Bold", fontSize: 18, color: C.success }}>Livreur trouvé !</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={styles.matchAvatar}>
          <Ionicons name="person" size={28} color={C.textSecondary} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.matchName}>{livreur.name}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
            <Ionicons name="star" size={12} color={C.accentGold} />
            <Text style={{ fontFamily: "SpaceMono_400Regular", fontSize: 13, color: C.accentGold }}>{livreur.rating}</Text>
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary }}> · {livreur.vehicle}</Text>
          </View>
        </View>
        <View style={{ backgroundColor: C.bgElevated, borderRadius: 12, padding: 10, alignItems: "center", borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: C.textSecondary }}>Arrivée</Text>
          <Text style={{ fontFamily: "Syne_700Bold", fontSize: 16, color: C.accentGold }}>{livreur.eta}</Text>
        </View>
      </View>
      <Pressable onPress={onClose} style={{ borderRadius: 14, overflow: "hidden" }}>
        <LinearGradient
          colors={[C.success, "#3A9E68"]}
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 16, gap: 10 }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="checkmark" size={20} color="white" />
          <Text style={{ fontFamily: "Syne_700Bold", fontSize: 16, color: "white" }}>Confirmer la livraison</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export default function SendScreen() {
  const insets = useSafeAreaInsets();
  const { C } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [selectedType, setSelectedType] = useState("small");
  const [isSearching, setIsSearching] = useState(false);
  const [matchedLivreur, setMatchedLivreur] = useState<Livreur | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 + 84 : 0;

  const selectedPkg = PACKAGE_TYPES.find((p) => p.id === selectedType);
  const estimatedPrice = selectedPkg ? selectedPkg.price + (pickup && dropoff ? 500 : 0) : 0;

  const handleSearch = async () => {
    if (!pickup || !dropoff) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSearching(true);
    await new Promise((r) => setTimeout(r, 2500));
    const randomLivreur = LIVREURS[Math.floor(Math.random() * LIVREURS.length)];
    setMatchedLivreur(randomLivreur);
    setIsSearching(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const canSearch = pickup.trim().length > 3 && dropoff.trim().length > 3 && !isSearching;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Text style={styles.headerTitle}>Envoyer un colis</Text>
          <Text style={styles.headerSubtitle}>Livraison rapide dans tout Ouagadougou</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ paddingBottom: bottomPadding + 120 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Itinéraire</Text>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "stretch" }}>
              <View style={{ alignItems: "center", paddingVertical: 16, gap: 0 }}>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.accentGold }} />
                <View style={{ flex: 1, width: 2, backgroundColor: C.border, marginVertical: 4 }} />
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.accentTerracotta }} />
              </View>
              <View style={styles.routeInputs}>
                <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 }}>
                  <Text style={styles.inputLabel}>DE</Text>
                  <TextInput
                    style={styles.routeInput}
                    value={pickup}
                    onChangeText={setPickup}
                    placeholder="Secteur 15, Gounghin..."
                    placeholderTextColor={C.textSecondary}
                  />
                </View>
                <View style={styles.routeDivider} />
                <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 }}>
                  <Text style={[styles.inputLabel, { color: C.accentTerracotta }]}>À</Text>
                  <TextInput
                    style={styles.routeInput}
                    value={dropoff}
                    onChangeText={setDropoff}
                    placeholder="Pissy, Tampouy..."
                    placeholderTextColor={C.textSecondary}
                  />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Type de livraison</Text>
            <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
              {PACKAGE_TYPES.map((pkg) => (
                <Pressable
                  key={pkg.id}
                  onPress={() => { setSelectedType(pkg.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={[styles.packageType, selectedType === pkg.id && { borderColor: C.accentGold }]}
                >
                  <View style={{
                    width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center",
                    backgroundColor: selectedType === pkg.id ? C.accentGold + "20" : C.bgElevated,
                  }}>
                    <Ionicons name={pkg.icon} size={24} color={selectedType === pkg.id ? C.accentGold : C.textSecondary} />
                  </View>
                  <Text style={[styles.packageLabel, selectedType === pkg.id && { color: C.accentGold }]}>
                    {pkg.label}
                  </Text>
                  <Text style={styles.packageDesc}>{pkg.desc}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {pickup && dropoff && (
            <Animated.View entering={FadeInDown.springify()} style={styles.section}>
              <Text style={styles.sectionTitle}>Estimation</Text>
              <View style={styles.priceCard}>
                <LinearGradient
                  colors={[C.bgCard, C.bgElevated]}
                  style={StyleSheet.absoluteFill}
                  borderRadius={16}
                />
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Type de colis</Text>
                  <Text style={styles.priceValue}>{selectedPkg?.label}</Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Distance estimée</Text>
                  <Text style={styles.priceValue}>~3.5 km</Text>
                </View>
                <View style={[styles.priceRow, { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 12, marginTop: 4 }]}>
                  <Text style={styles.priceTotalLabel}>Prix estimé</Text>
                  <Text style={styles.priceTotalValue}>{formatFCFA(estimatedPrice)}</Text>
                </View>
              </View>
            </Animated.View>
          )}

          {matchedLivreur && (
            <View style={styles.section}>
              <LivreurMatchCard
                livreur={matchedLivreur}
                onClose={() => { setMatchedLivreur(null); setPickup(""); setDropoff(""); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
                C={C}
                styles={styles}
              />
            </View>
          )}
        </ScrollView>

        {!matchedLivreur && (
          <View style={[styles.ctaContainer, { paddingBottom: insets.bottom + 16 }]}>
            <Pressable
              onPress={handleSearch}
              disabled={!canSearch}
              style={({ pressed }) => [
                styles.searchBtn,
                { backgroundColor: canSearch ? C.accentGold : C.border, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              {isSearching ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <ActivityIndicator color={C.bgPrimary} />
                  <Text style={[styles.searchBtnText, { color: C.bgPrimary }]}>Recherche en cours...</Text>
                </View>
              ) : (
                <>
                  <Ionicons name="bicycle-outline" size={22} color={canSearch ? C.bgPrimary : C.textSecondary} />
                  <Text style={[styles.searchBtnText, { color: canSearch ? C.bgPrimary : C.textSecondary }]}>
                    Trouver un livreur
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
