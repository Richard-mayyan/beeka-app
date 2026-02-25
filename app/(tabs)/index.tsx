import React, { useState, useRef } from "react";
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
import { RESTAURANTS, MENU_ITEMS, NEIGHBORHOODS, formatFCFA, Restaurant, MenuItem } from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.72;

function SkeletonBox({ width: w, height: h, borderRadius = 8, style }: any) {
  const opacity = useSharedValue(0.5);
  return (
    <Animated.View
      style={[{ width: w, height: h, borderRadius, backgroundColor: Colors.wara.bgElevated }, style]}
    />
  );
}

function RestaurantCard({ restaurant, index }: { restaurant: Restaurant; index: number }) {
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
          <LinearGradient
            colors={["transparent", "rgba(15,26,20,0.85)"]}
            style={StyleSheet.absoluteFill}
          />
          {restaurant.isPopular && (
            <View style={styles.popularBadge}>
              <Ionicons name="flame" size={12} color={Colors.wara.bgPrimary} />
              <Text style={styles.popularBadgeText}>Populaire</Text>
            </View>
          )}
          {!restaurant.isOpen && (
            <View style={styles.closedOverlay}>
              <Text style={styles.closedText}>Fermé</Text>
            </View>
          )}
          <View style={styles.deliveryTimeBadge}>
            <Ionicons name="time-outline" size={12} color={Colors.wara.textPrimary} />
            <Text style={styles.deliveryTimeText}>{restaurant.deliveryTime}</Text>
          </View>
        </View>
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName} numberOfLines={1}>{restaurant.name}</Text>
          <Text style={styles.restaurantCuisine} numberOfLines={1}>{restaurant.cuisine}</Text>
          <View style={styles.restaurantMeta}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color={Colors.wara.accentGold} />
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

function PopularDishCard({ item, index }: { item: MenuItem; index: number }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()} style={animStyle}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          const res = RESTAURANTS.find((r) => r.id === item.restaurantId);
          if (res) router.push({ pathname: "/restaurant/[id]", params: { id: item.restaurantId } });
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
              <Ionicons name="add" size={18} color={Colors.wara.bgPrimary} />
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

  return (
    <View style={[styles.container]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.wara.accentGold}
          />
        }
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
      >
        <LinearGradient
          colors={["#1A3A2A", "#0F1A14", "#0F1A14"]}
          style={[styles.headerGradient, { paddingTop: topPadding + 16 }]}
        >
          <View style={styles.headerTop}>
            <View style={styles.greetingArea}>
              <Text style={styles.greeting}>Bonjour, {userName}</Text>
              <Pressable
                onPress={() => setShowNeighborhoods(!showNeighborhoods)}
                style={styles.locationRow}
              >
                <Ionicons name="location" size={14} color={Colors.wara.accentGold} />
                <Text style={styles.locationText} numberOfLines={1}>{userNeighborhood}</Text>
                <Ionicons name="chevron-down" size={14} color={Colors.wara.textSecondary} />
              </Pressable>
            </View>
            <Pressable style={styles.notifButton}>
              <Ionicons name="notifications-outline" size={22} color={Colors.wara.textPrimary} />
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
                  <Ionicons name="location-outline" size={16} color={Colors.wara.accentGold} />
                  <Text style={styles.neighborhoodText}>{n}</Text>
                </Pressable>
              ))}
            </Animated.View>
          )}

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={Colors.wara.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Que voulez-vous aujourd'hui ?"
              placeholderTextColor={Colors.wara.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={18} color={Colors.wara.textSecondary} />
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
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + "20", borderColor: action.color + "30" }]}>
                  <Ionicons name={action.icon as any} size={24} color={action.comingSoon ? Colors.wara.textSecondary : action.color} />
                </View>
                <Text style={[styles.quickActionLabel, action.comingSoon && { color: Colors.wara.textSecondary }]}>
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
            colors={[Colors.wara.accentGold, Colors.wara.accentTerracotta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.promoBannerGradient}
          >
            <View style={styles.promoContent}>
              <View>
                <Text style={styles.promoTitle}>1ère commande</Text>
                <Text style={styles.promoSubtitle}>500 FCFA offerts</Text>
                <Text style={styles.promoDesc}>avec le code WARA500</Text>
              </View>
              <View style={styles.promoIconContainer}>
                <Ionicons name="gift" size={40} color="rgba(255,255,255,0.9)" />
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Restaurants proches</Text>
            <Pressable>
              <Text style={styles.seeAllText}>Voir tout</Text>
            </Pressable>
          </View>
          {searchQuery ? (
            filteredRestaurants.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={40} color={Colors.wara.textSecondary} />
                <Text style={styles.emptyText}>Aucun résultat pour "{searchQuery}"</Text>
              </View>
            ) : (
              filteredRestaurants.map((r, i) => (
                <RestaurantCard key={r.id} restaurant={r} index={i} />
              ))
            )
          ) : (
            <FlatList
              data={RESTAURANTS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              renderItem={({ item, index }) => (
                <RestaurantCard restaurant={item} index={index} />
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
              <PopularDishCard key={dish.id} item={dish} index={i} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const QUICK_ACTIONS = [
  {
    id: "food",
    label: "Restaurants",
    icon: "restaurant-outline",
    color: Colors.wara.accentGold,
    comingSoon: false,
    onPress: () => {},
  },
  {
    id: "package",
    label: "Colis",
    icon: "cube-outline",
    color: Colors.wara.accentTerracotta,
    comingSoon: false,
    onPress: () => router.push("/(tabs)/send"),
  },
  {
    id: "grocery",
    label: "Courses",
    icon: "cart-outline",
    color: Colors.wara.success,
    comingSoon: true,
    onPress: () => {},
  },
  {
    id: "car",
    label: "Voiture",
    icon: "car-outline",
    color: "#6B9EFF",
    comingSoon: true,
    onPress: () => {},
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greetingArea: {
    gap: 4,
  },
  greeting: {
    fontFamily: "Syne_700Bold",
    fontSize: 26,
    color: Colors.wara.textPrimary,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
    maxWidth: 200,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notifDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.wara.accentTerracotta,
    borderWidth: 1.5,
    borderColor: Colors.wara.bgCard,
  },
  neighborhoodDropdown: {
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
  },
  neighborhoodItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
  },
  neighborhoodText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
    justifyContent: "space-between",
  },
  quickActionItem: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    position: "relative",
  },
  quickActionLocked: {
    opacity: 0.7,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  quickActionLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: Colors.wara.textPrimary,
    textAlign: "center",
  },
  soonBadge: {
    position: "absolute",
    top: -4,
    right: -2,
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  soonText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 8,
    color: Colors.wara.textSecondary,
  },
  promoBanner: {
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 20,
    overflow: "hidden",
  },
  promoBannerGradient: {
    padding: 20,
  },
  promoContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  promoTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 20,
    color: "white",
  },
  promoSubtitle: {
    fontFamily: "Syne_800ExtraBold",
    fontSize: 26,
    color: "white",
    lineHeight: 32,
  },
  promoDesc: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
  },
  promoIconContainer: {
    opacity: 0.9,
  },
  section: {
    paddingTop: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 20,
    color: Colors.wara.textPrimary,
  },
  seeAllText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.wara.accentGold,
  },
  restaurantCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  restaurantImageContainer: {
    height: 140,
    position: "relative",
  },
  restaurantImage: {
    width: "100%",
    height: "100%",
  },
  popularBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: Colors.wara.accentGold,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  popularBadgeText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    color: Colors.wara.bgPrimary,
  },
  closedOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(15,26,20,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  closedText: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.textSecondary,
  },
  deliveryTimeBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(15,26,20,0.8)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  deliveryTimeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: Colors.wara.textPrimary,
  },
  restaurantInfo: {
    padding: 12,
    gap: 4,
  },
  restaurantName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  restaurantCuisine: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  restaurantMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 12,
    color: Colors.wara.accentGold,
  },
  metaDot: {
    color: Colors.wara.textSecondary,
    fontSize: 14,
  },
  deliveryFeeText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
  },
  dishList: {
    paddingHorizontal: 20,
    gap: 10,
  },
  dishCard: {
    flexDirection: "row",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.wara.border,
    alignItems: "center",
  },
  dishImage: {
    width: 88,
    height: 88,
  },
  dishInfo: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: "space-between",
    gap: 8,
  },
  dishTexts: {
    gap: 3,
  },
  dishName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  dishRestaurant: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
  },
  dishPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dishPrice: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.accentGold,
  },
  addDishButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: Colors.wara.accentGold,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    color: Colors.wara.textSecondary,
    textAlign: "center",
  },
});
