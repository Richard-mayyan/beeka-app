import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  FlatList,
  Image,
  Dimensions,
  Platform,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import APP from "@/constants/app";
import {
  RESTAURANTS,
  MENU_ITEMS,
  NEIGHBORHOODS,
  formatFCFA,
  Restaurant,
  MenuItem,
} from "@/src/data/mock";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.72;

const createStyles = (C: WARAColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bgPrimary },
    headerGradient: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
    headerTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
    greetingArea: { gap: 4 },
    greeting: { fontFamily: "Syne_700Bold", fontSize: 26, color: C.textPrimary },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    locationText: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary, maxWidth: 200 },
    notifButton: {
      width: 44, height: 44, borderRadius: 22,
      backgroundColor: C.bgCard, alignItems: "center", justifyContent: "center", position: "relative",
    },
    notifDot: {
      position: "absolute", top: 10, right: 10, width: 8, height: 8,
      borderRadius: 4, backgroundColor: C.accentTerracotta, borderWidth: 1.5, borderColor: C.bgCard,
    },
    neighborhoodDropdown: {
      backgroundColor: C.bgElevated, borderRadius: 16,
      borderWidth: 1, borderColor: C.border, overflow: "hidden",
    },
    neighborhoodItem: {
      flexDirection: "row", alignItems: "center",
      paddingHorizontal: 16, paddingVertical: 12, gap: 10,
      borderBottomWidth: 1, borderBottomColor: C.border,
    },
    neighborhoodText: { fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textPrimary },
    searchBar: {
      flexDirection: "row", alignItems: "center",
      backgroundColor: C.bgCard, borderRadius: 14,
      paddingHorizontal: 14, paddingVertical: 12, gap: 10,
      borderWidth: 1, borderColor: C.border,
    },
    searchInput: { flex: 1, fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textPrimary },
    quickActions: {
      flexDirection: "row", paddingHorizontal: 20, paddingVertical: 20,
      gap: 12, justifyContent: "space-between",
    },
    quickActionItem: { flex: 1, alignItems: "center", gap: 8, position: "relative" },
    quickActionLocked: { opacity: 0.7 },
    quickActionLabel: { fontFamily: "DMSans_500Medium", fontSize: 12, color: C.textPrimary, textAlign: "center" },
    soonBadge: {
      position: "absolute", top: -4, right: -2,
      backgroundColor: C.bgElevated, borderRadius: 6,
      paddingHorizontal: 4, paddingVertical: 2,
      borderWidth: 1, borderColor: C.border,
    },
    soonText: { fontFamily: "DMSans_400Regular", fontSize: 8, color: C.textSecondary },
    promoBanner: { marginHorizontal: 20, marginBottom: 8, borderRadius: 20, overflow: "hidden" },
    promoTitle: { fontFamily: "Syne_700Bold", fontSize: 20, color: "white" },
    promoSubtitle: { fontFamily: "Syne_800ExtraBold", fontSize: 26, color: "white", lineHeight: 32 },
    promoDesc: { fontFamily: "DMSans_400Regular", fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 },
    section: { paddingTop: 16, gap: 12 },
    sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20 },
    sectionTitle: { fontFamily: "Syne_700Bold", fontSize: 20, color: C.textPrimary },
    seeAllText: { fontFamily: "DMSans_500Medium", fontSize: 14, color: C.accentGold },
    restaurantCard: {
      width: CARD_WIDTH, backgroundColor: C.bgCard,
      borderRadius: 20, overflow: "hidden",
      borderWidth: 1, borderColor: C.border,
    },
    restaurantImageContainer: { height: 140, position: "relative" },
    restaurantImage: { width: "100%", height: "100%" },
    popularBadge: {
      position: "absolute", top: 10, left: 10,
      backgroundColor: C.accentGold, borderRadius: 8,
      paddingHorizontal: 8, paddingVertical: 4,
      flexDirection: "row", alignItems: "center", gap: 4,
    },
    popularBadgeText: { fontFamily: "DMSans_700Bold", fontSize: 10, color: C.bgPrimary },
    closedOverlay: {
      position: "absolute", inset: 0,
      backgroundColor: "rgba(15,26,20,0.65)",
      alignItems: "center", justifyContent: "center",
    },
    closedText: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textSecondary },
    deliveryTimeBadge: {
      position: "absolute", bottom: 10, right: 10,
      backgroundColor: "rgba(15,26,20,0.8)", borderRadius: 8,
      paddingHorizontal: 8, paddingVertical: 4,
      flexDirection: "row", alignItems: "center", gap: 4,
    },
    deliveryTimeText: { fontFamily: "DMSans_500Medium", fontSize: 11, color: "#F5F0E8" },
    restaurantInfo: { padding: 12, gap: 4 },
    restaurantName: { fontFamily: "Syne_600SemiBold", fontSize: 16, color: C.textPrimary },
    restaurantCuisine: { fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary },
    restaurantMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    ratingText: { fontFamily: "SpaceMono_400Regular", fontSize: 12, color: C.accentGold },
    metaDot: { color: C.textSecondary, fontSize: 14 },
    deliveryFeeText: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary },
    dishList: { paddingHorizontal: 20, gap: 10 },
    dishCard: {
      flexDirection: "row", backgroundColor: C.bgCard, borderRadius: 16,
      overflow: "hidden", borderWidth: 1, borderColor: C.border, alignItems: "center",
    },
    dishImage: { width: 88, height: 88 },
    dishInfo: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, justifyContent: "space-between", gap: 8 },
    dishTexts: { gap: 3 },
    dishName: { fontFamily: "Syne_600SemiBold", fontSize: 15, color: C.textPrimary },
    dishRestaurant: { fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary },
    dishPriceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    dishPrice: { fontFamily: "SpaceMono_400Regular", fontSize: 14, color: C.accentGold },
    addDishButton: {
      width: 30, height: 30, borderRadius: 10,
      backgroundColor: C.accentGold, alignItems: "center", justifyContent: "center",
    },
    emptyState: { alignItems: "center", paddingVertical: 48, gap: 12, paddingHorizontal: 20 },
    emptyText: { fontFamily: "DMSans_400Regular", fontSize: 16, color: C.textSecondary, textAlign: "center" },
  });

function RestaurantCard({ restaurant, index, C, styles }: { restaurant: Restaurant; index: number; C: WARAColors; styles: any }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={animStyle}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: "/restaurant/[id]", params: { id: restaurant.id } });
        }}
        style={styles.restaurantCard}
      >
        <View style={styles.restaurantImageContainer}>
          <Image source={{ uri: restaurant.image }} style={styles.restaurantImage} />
          <LinearGradient colors={["transparent", "rgba(15,26,20,0.85)"]} style={StyleSheet.absoluteFill} />
          {restaurant.isPopular && (
            <View style={styles.popularBadge}>
              <Ionicons name="flame" size={12} color={C.bgPrimary} />
              <Text style={styles.popularBadgeText}>Populaire</Text>
            </View>
          )}
          {!restaurant.isOpen && (
            <View style={styles.closedOverlay}>
              <Text style={styles.closedText}>Fermé</Text>
            </View>
          )}
          <View style={styles.deliveryTimeBadge}>
            <Ionicons name="time-outline" size={12} color="#F5F0E8" />
            <Text style={styles.deliveryTimeText}>{restaurant.deliveryTime}</Text>
          </View>
        </View>
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName} numberOfLines={1}>{restaurant.name}</Text>
          <Text style={styles.restaurantCuisine} numberOfLines={1}>{restaurant.cuisine}</Text>
          <View style={styles.restaurantMeta}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color={C.accentGold} />
              <Text style={styles.ratingText}>{restaurant.rating}</Text>
            </View>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.deliveryFeeText}>{formatFCFA(restaurant.deliveryFee)}</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function PopularDishCard({ item, index, C, styles }: { item: MenuItem; index: number; C: WARAColors; styles: any }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()} style={animStyle}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: "/restaurant/[id]", params: { id: item.restaurantId } });
        }}
        style={styles.dishCard}
      >
        <Image source={{ uri: item.image }} style={styles.dishImage} />
        <View style={styles.dishInfo}>
          <View style={styles.dishTexts}>
            <Text style={styles.dishName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.dishRestaurant} numberOfLines={1}>
              {RESTAURANTS.find((r) => r.id === item.restaurantId)?.name}
            </Text>
          </View>
          <View style={styles.dishPriceRow}>
            <Text style={styles.dishPrice}>{formatFCFA(item.price)}</Text>
            <View style={styles.addDishButton}>
              <Ionicons name="add" size={18} color={C.bgPrimary} />
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { userName, userNeighborhood, updateNeighborhood } = useUser();
  const { C, isDark } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const [showNeighborhoods, setShowNeighborhoods] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;
  const popularDishes = MENU_ITEMS.filter((i) => i.isPopular).slice(0, 6);

  const filteredRestaurants = searchQuery
    ? RESTAURANTS.filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : RESTAURANTS;

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1200));
    setRefreshing(false);
  };

  const QUICK_ACTIONS = [
    { id: "food", label: "Restaurants", icon: "restaurant-outline" as const, color: C.accentGold, comingSoon: false, onPress: () => {} },
    { id: "package", label: "Colis", icon: "cube-outline" as const, color: C.accentTerracotta, comingSoon: false, onPress: () => router.push("/(tabs)/send") },
    { id: "grocery", label: "Courses", icon: "cart-outline" as const, color: C.success, comingSoon: true, onPress: () => {} },
    { id: "car", label: "Voiture", icon: "car-outline" as const, color: "#6B9EFF", comingSoon: true, onPress: () => {} },
  ];

  const headerGradientColors: [string, string, string] = isDark
    ? ["#1A3A2A", "#0F1A14", "#0F1A14"]
    : [C.bgCard, C.bgElevated, C.bgPrimary];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accentGold} />
        }
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
      >
        <LinearGradient
          colors={headerGradientColors}
          style={[styles.headerGradient, { paddingTop: topPadding + 16 }]}
        >
          <View style={styles.headerTop}>
            <View style={styles.greetingArea}>
              <Text style={styles.greeting}>Bonjour, {userName}</Text>
              <Pressable onPress={() => setShowNeighborhoods(!showNeighborhoods)} style={styles.locationRow}>
                <Ionicons name="location" size={14} color={C.accentGold} />
                <Text style={styles.locationText} numberOfLines={1}>{userNeighborhood}</Text>
                <Ionicons name="chevron-down" size={14} color={C.textSecondary} />
              </Pressable>
            </View>
            <Pressable style={styles.notifButton}>
              <Ionicons name="notifications-outline" size={22} color={C.textPrimary} />
              <View style={styles.notifDot} />
            </Pressable>
          </View>

          {showNeighborhoods && (
            <Animated.View entering={FadeInDown.springify()} style={styles.neighborhoodDropdown}>
              {NEIGHBORHOODS.map((n) => (
                <Pressable
                  key={n}
                  onPress={() => {
                    updateNeighborhood(n + ", Ouagadougou");
                    setShowNeighborhoods(false);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={styles.neighborhoodItem}
                >
                  <Ionicons name="location-outline" size={16} color={C.accentGold} />
                  <Text style={styles.neighborhoodText}>{n}</Text>
                </Pressable>
              ))}
            </Animated.View>
          )}

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={C.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Que voulez-vous aujourd'hui ?"
              placeholderTextColor={C.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={18} color={C.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        </LinearGradient>

        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action, i) => (
            <Animated.View key={action.id} entering={FadeInDown.delay(i * 60).springify()}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  if (!action.comingSoon) action.onPress();
                }}
                style={[styles.quickActionItem, action.comingSoon && styles.quickActionLocked]}
              >
                <View style={{
                  width: 60, height: 60, borderRadius: 18,
                  backgroundColor: action.color + "20",
                  borderWidth: 1, borderColor: action.color + "30",
                  alignItems: "center", justifyContent: "center",
                }}>
                  <Ionicons
                    name={action.icon}
                    size={24}
                    color={action.comingSoon ? C.textSecondary : action.color}
                  />
                </View>
                <Text style={[styles.quickActionLabel, action.comingSoon && { color: C.textSecondary }]}>
                  {action.label}
                </Text>
                {action.comingSoon && (
                  <View style={styles.soonBadge}>
                    <Text style={styles.soonText}>Bientôt</Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.promoBanner}>
          <LinearGradient
            colors={[C.accentGold, C.accentTerracotta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ padding: 20, borderRadius: 20 }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View>
                <Text style={styles.promoTitle}>1ère commande</Text>
                <Text style={styles.promoSubtitle}>500 FCFA offerts</Text>
                <Text style={styles.promoDesc}>avec le code {APP.promoCode}</Text>
              </View>
              <Ionicons name="gift" size={40} color="rgba(255,255,255,0.9)" />
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Restaurants proches</Text>
            <Pressable><Text style={styles.seeAllText}>Voir tout</Text></Pressable>
          </View>
          {searchQuery ? (
            filteredRestaurants.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={40} color={C.textSecondary} />
                <Text style={styles.emptyText}>Aucun résultat pour "{searchQuery}"</Text>
              </View>
            ) : (
              <View style={{ paddingHorizontal: 20, gap: 12 }}>
                {filteredRestaurants.map((r, i) => (
                  <RestaurantCard key={r.id} restaurant={r} index={i} C={C} styles={styles} />
                ))}
              </View>
            )
          ) : (
            <FlatList
              data={RESTAURANTS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              renderItem={({ item, index }) => (
                <RestaurantCard restaurant={item} index={index} C={C} styles={styles} />
              )}
              scrollEnabled={!!RESTAURANTS.length}
            />
          )}
        </View>

        <View style={[styles.section, { marginTop: 8 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Populaire en ce moment</Text>
          </View>
          <View style={styles.dishList}>
            {popularDishes.map((dish, i) => (
              <PopularDishCard key={dish.id} item={dish} index={i} C={C} styles={styles} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
