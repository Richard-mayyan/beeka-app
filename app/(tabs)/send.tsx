import React, { useState, useEffect } from "react";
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
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { LIVREURS, formatFCFA, Livreur } from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const PACKAGE_TYPES = [
  { id: "small", label: "Petit colis", desc: "< 5 kg", icon: "cube-outline" as const, price: 1000 },
  { id: "medium", label: "Moyen colis", desc: "5-15 kg", icon: "archive-outline" as const, price: 1500 },
  { id: "large", label: "Grand colis", desc: "> 15 kg", icon: "boat-outline" as const, price: 2500 },
  { id: "moto", label: "Moto-taxi", desc: "Personne", icon: "person-outline" as const, price: 500 },
];

function LivreurMatchCard({ livreur, onClose }: { livreur: Livreur; onClose: () => void }) {
  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.matchCard}>
      <View style={styles.matchHeader}>
        <View style={styles.matchSuccess}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.wara.success} />
          <Text style={styles.matchSuccessText}>Livreur trouvé !</Text>
        </View>
      </View>

      <View style={styles.matchLivreur}>
        <View style={styles.matchAvatar}>
          <Ionicons name="person" size={28} color={Colors.wara.textSecondary} />
        </View>
        <View style={styles.matchDetails}>
          <Text style={styles.matchName}>{livreur.name}</Text>
          <View style={styles.matchMeta}>
            <Ionicons name="star" size={12} color={Colors.wara.accentGold} />
            <Text style={styles.matchRating}>{livreur.rating}</Text>
            <Text style={styles.matchVehicle}> · {livreur.vehicle}</Text>
          </View>
        </View>
        <View style={styles.matchEtaBadge}>
          <Text style={styles.matchEtaLabel}>Arrivée</Text>
          <Text style={styles.matchEta}>{livreur.eta}</Text>
        </View>
      </View>

      <Pressable
        onPress={onClose}
        style={({ pressed }) => [styles.matchCta, { opacity: pressed ? 0.85 : 1 }]}
      >
        <LinearGradient
          colors={[Colors.wara.success, "#3A9E68"]}
          style={styles.matchCtaGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="checkmark" size={20} color="white" />
          <Text style={styles.matchCtaText}>Confirmer la livraison</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export default function SendScreen() {
  const insets = useSafeAreaInsets();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [selectedType, setSelectedType] = useState("small");
  const [isSearching, setIsSearching] = useState(false);
  const [matchedLivreur, setMatchedLivreur] = useState<Livreur | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 + 84 : 0;

  const selectedPkg = PACKAGE_TYPES.find((p) => p.id === selectedType);
  const estimatedPrice = selectedPkg ? selectedPkg.price + (pickup && dropoff ? 500 : 0) : 0;

  const spinValue = useSharedValue(0);
  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinValue.value * 360}deg` }],
  }));

  const handleSearch = async () => {
    if (!pickup || !dropoff) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSearching(true);
    spinValue.value = withRepeat(withTiming(1, { duration: 800 }), -1, false);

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

            <View style={styles.routeContainer}>
              <View style={styles.routeIndicator}>
                <View style={[styles.routeDot, { backgroundColor: Colors.wara.accentGold }]} />
                <View style={styles.routeLine} />
                <View style={[styles.routeDot, { backgroundColor: Colors.wara.accentTerracotta }]} />
              </View>

              <View style={styles.routeInputs}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>DE</Text>
                  <TextInput
                    style={styles.routeInput}
                    value={pickup}
                    onChangeText={setPickup}
                    placeholder="Secteur 15, Gounghin..."
                    placeholderTextColor={Colors.wara.textSecondary}
                  />
                </View>
                <View style={styles.routeDivider} />
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: Colors.wara.accentTerracotta }]}>À</Text>
                  <TextInput
                    style={styles.routeInput}
                    value={dropoff}
                    onChangeText={setDropoff}
                    placeholder="Pissy, Tampouy..."
                    placeholderTextColor={Colors.wara.textSecondary}
                  />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Type de livraison</Text>
            <View style={styles.packageTypes}>
              {PACKAGE_TYPES.map((pkg) => (
                <Pressable
                  key={pkg.id}
                  onPress={() => {
                    setSelectedType(pkg.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[styles.packageType, selectedType === pkg.id && styles.packageTypeActive]}
                >
                  <View style={[styles.packageIcon, { backgroundColor: selectedType === pkg.id ? Colors.wara.accentGold + "20" : Colors.wara.bgElevated }]}>
                    <Ionicons
                      name={pkg.icon}
                      size={24}
                      color={selectedType === pkg.id ? Colors.wara.accentGold : Colors.wara.textSecondary}
                    />
                  </View>
                  <Text style={[styles.packageLabel, selectedType === pkg.id && styles.packageLabelActive]}>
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
                  colors={["#1A3A2A", "#243329"]}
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
                <View style={[styles.priceRow, styles.priceTotalRow]}>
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
                onClose={() => {
                  setMatchedLivreur(null);
                  setPickup("");
                  setDropoff("");
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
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
                {
                  backgroundColor: canSearch ? Colors.wara.accentGold : Colors.wara.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {isSearching ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <ActivityIndicator color={Colors.wara.bgPrimary} />
                  <Text style={[styles.searchBtnText, { color: Colors.wara.bgPrimary }]}>Recherche en cours...</Text>
                </View>
              ) : (
                <>
                  <Ionicons
                    name="bicycle-outline"
                    size={22}
                    color={canSearch ? Colors.wara.bgPrimary : Colors.wara.textSecondary}
                  />
                  <Text style={[styles.searchBtnText, { color: canSearch ? Colors.wara.bgPrimary : Colors.wara.textSecondary }]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
    gap: 4,
  },
  headerTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 28,
    color: Colors.wara.textPrimary,
  },
  headerSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
    gap: 16,
  },
  sectionTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.textPrimary,
  },
  routeContainer: {
    flexDirection: "row",
    gap: 12,
    alignItems: "stretch",
  },
  routeIndicator: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 0,
  },
  routeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  routeLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.wara.border,
    marginVertical: 4,
  },
  routeInputs: {
    flex: 1,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  inputLabel: {
    fontFamily: "Syne_700Bold",
    fontSize: 11,
    color: Colors.wara.accentGold,
    width: 20,
    letterSpacing: 0.5,
  },
  routeInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  routeDivider: {
    height: 1,
    backgroundColor: Colors.wara.border,
    marginHorizontal: 16,
  },
  packageTypes: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  packageType: {
    width: "46%",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.wara.border,
    alignItems: "flex-start",
    gap: 8,
  },
  packageTypeActive: {
    borderColor: Colors.wara.accentGold,
  },
  packageIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  packageLabel: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  packageLabelActive: {
    color: Colors.wara.accentGold,
  },
  packageDesc: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
  },
  priceCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    padding: 16,
    gap: 12,
    overflow: "hidden",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  priceValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.wara.textPrimary,
  },
  priceTotalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.wara.border,
    paddingTop: 12,
    marginTop: 4,
  },
  priceTotalLabel: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  priceTotalValue: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 18,
    color: Colors.wara.accentGold,
  },
  matchCard: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.wara.success + "60",
    gap: 16,
  },
  matchHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  matchSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  matchSuccessText: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.success,
  },
  matchLivreur: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  matchAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.wara.bgElevated,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  matchDetails: {
    flex: 1,
    gap: 4,
  },
  matchName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  matchMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  matchRating: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.accentGold,
  },
  matchVehicle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  matchEtaBadge: {
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  matchEtaLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: Colors.wara.textSecondary,
  },
  matchEta: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.accentGold,
  },
  matchCta: {
    borderRadius: 14,
    overflow: "hidden",
  },
  matchCtaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
  },
  matchCtaText: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: "white",
  },
  ctaContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: Colors.wara.bgPrimary,
    borderTopWidth: 1,
    borderTopColor: Colors.wara.border,
  },
  searchBtn: {
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  searchBtnText: {
    fontFamily: "Syne_700Bold",
    fontSize: 17,
  },
});
