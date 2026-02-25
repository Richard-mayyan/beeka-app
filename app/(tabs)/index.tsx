import React, { useState } from "react";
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
  withTiming,
  withSequence,
  FadeInDown,
  FadeIn,
  ZoomIn,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import { useCart } from "@/src/context/CartContext";
import {
  RESTAURANTS,
  MENU_ITEMS,
  NEIGHBORHOODS,
  formatFCFA,
  Restaurant,
  MenuItem,
} from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width * 0.74;

function FloatingCartButton() {
  const { itemCount, total } = useCart();
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(0);
  const translateY = useSharedValue(30);
  const pressScale = useSharedValue(1);

  React.useEffect(() => {
    if (itemCount > 0) {
      scale.value = withSpring(1, { damping: 14, stiffness: 200 });
      translateY.value = withSpring(0, { damping: 14, stiffness: 200 });
    } else {
      scale.value = withSpring(0, { damping: 18 });
      translateY.value = withSpring(30, { damping: 18 });
    }
  }, [itemCount]);

  const wrapperStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scale.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  if (itemCount === 0) return null;

  const bottomOffset =
    Platform.OS === "web" ? 34 + 84 + 16 : insets.bottom + 74;

  return (
    <Animated.View style={[styles.floatingCartWrapper, { bottom: bottomOffset }, wrapperStyle]}>
      <Animated.View style={btnStyle}>
        <Pressable
          onPressIn={() => { pressScale.value = withSpring(0.96); }}
          onPressOut={() => { pressScale.value = withSpring(1); }}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/cart");
          }}
          style={styles.floatingCartBtn}
        >
          <LinearGradient
            colors={[Colors.wara.accentGold, Colors.wara.accentTerracotta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.floatingCartGradient}
          >
            <View style={styles.floatingCartBadge}>
              <Text style={styles.floatingCartCount}>{itemCount}</Text>
            </View>
            <Text style={styles.floatingCartLabel}>Mon Panier</Text>
            <Text style={styles.floatingCartTotal}>{formatFCFA(total)}</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function RestaurantCard({ restaurant, index }: { restaurant: Restaurant; index: number }) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 90).springify().damping(18)}>
      <Animated.View style={cardStyle}>
        <Pressable
          onPressIn={() => {
            scale.value = withSpring(0.96, { damping: 20 });
            glowOpacity.value = withTiming(1, { duration: 120 });
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          onPressOut={() => {
            scale.value = withSpring(1, { damping: 16 });
            glowOpacity.value = withTiming(0, { duration: 200 });
          }}
          onPress={() => {
            router.push({ pathname: "/restaurant/[id]", params: { id: restaurant.id } });
          }}
          style={styles.restaurantCard}
        >
          <Animated.View style={[styles.cardGlow, glowStyle]} />
          <View style={styles.restaurantImageContainer}>
            <Image source={{ uri: restaurant.image }} style={styles.restaurantImage} />
            <LinearGradient
              colors={["rgba(8,8,8,0)", "rgba(8,8,8,0.5)", "rgba(8,8,8,0.95)"]}
              locations={[0, 0.5, 1]}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={["rgba(135,4,1,0.22)", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.6 }}
              style={StyleSheet.absoluteFill}
            />
            {restaurant.isPopular && (
              <Animated.View
                entering={ZoomIn.delay(index * 90 + 200).springify()}
                style={styles.popularBadge}
              >
                <Ionicons name="flame" size={11} color="#fff" />
                <Text style={styles.popularBadgeText}>Populaire</Text>
              </Animated.View>
            )}
            {!restaurant.isOpen && (
              <View style={styles.closedOverlay}>
                <Text style={styles.closedText}>Fermé</Text>
              </View>
            )}
            <View style={styles.deliveryTimeBadge}>
              <Ionicons name="time-outline" size={11} color={Colors.wara.textSecondary} />
              <Text style={styles.deliveryTimeText}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={styles.restaurantNameOnImage}>
              <Text style={styles.restaurantNameLarge} numberOfLines={1}>{restaurant.name}</Text>
              <Text style={styles.restaurantCuisineSmall} numberOfLines={1}>{restaurant.cuisine}</Text>
            </View>
          </View>
          <View style={styles.restaurantInfo}>
            <View style={styles.restaurantMeta}>
              <View style={styles.ratingChip}>
                <Ionicons name="star" size={11} color={Colors.wara.accentGold} />
                <Text style={styles.ratingText}>{restaurant.rating}</Text>
              </View>
              <Text style={styles.reviewCount}>({restaurant.reviewCount})</Text>
              <View style={styles.metaSeparator} />
              <Ionicons name="bicycle-outline" size={12} color={Colors.wara.textSecondary} />
              <Text style={styles.deliveryFeeText}>{formatFCFA(restaurant.deliveryFee)}</Text>
              <View style={styles.metaSeparator} />
              <Text style={styles.minOrderText}>min {formatFCFA(restaurant.minOrder)}</Text>
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function PopularDishCard({ item, index }: { item: MenuItem; index: number }) {
  const scale = useSharedValue(1);
  const addScale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const addStyle = useAnimatedStyle(() => ({ transform: [{ scale: addScale.value }] }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 70).springify().damping(18)}>
      <Animated.View style={cardStyle}>
        <Pressable
          onPressIn={() => {
            scale.value = withSpring(0.97, { damping: 20 });
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          onPressOut={() => { scale.value = withSpring(1, { damping: 16 }); }}
          onPress={() => {
            router.push({ pathname: "/restaurant/[id]", params: { id: item.restaurantId } });
          }}
          style={styles.dishCard}
        >
          <View style={styles.dishImageContainer}>
            <Image source={{ uri: item.image }} style={styles.dishImage} />
            <LinearGradient
              colors={["transparent", "rgba(8,8,8,0.3)"]}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View style={styles.dishInfo}>
            <View style={styles.dishTexts}>
              <Text style={styles.dishName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.dishRestaurant} numberOfLines={1}>
                {RESTAURANTS.find((r) => r.id === item.restaurantId)?.name}
              </Text>
            </View>
            <View style={styles.dishPriceRow}>
              <Text style={styles.dishPrice}>{formatFCFA(item.price)}</Text>
              <Animated.View style={addStyle}>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    addScale.value = withSequence(
                      withSpring(1.3, { damping: 10 }),
                      withSpring(1)
                    );
                    router.push({ pathname: "/restaurant/[id]", params: { id: item.restaurantId } });
                  }}
                  style={styles.addDishButton}
                >
                  <Ionicons name="add" size={18} color="#fff" />
                </Pressable>
              </Animated.View>
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function QuickActionButton({
  action,
  index,
}: {
  action: (typeof QUICK_ACTIONS)[0];
  index: number;
}) {
  const scale = useSharedValue(1);
  const iconScale = useSharedValue(1);
  const outerStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 55).springify()} style={styles.quickActionItem}>
      <Animated.View style={outerStyle}>
        <Pressable
          onPressIn={() => {
            scale.value = withSpring(0.9, { damping: 15 });
            iconScale.value = withSpring(1.18, { damping: 12 });
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          onPressOut={() => {
            scale.value = withSpring(1, { damping: 12 });
            iconScale.value = withSpring(1, { damping: 12 });
          }}
          onPress={() => {
            if (!action.comingSoon) action.onPress();
            else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }}
          style={styles.quickActionPressable}
        >
          <View
            style={[
              styles.quickActionIcon,
              {
                backgroundColor: action.comingSoon
                  ? Colors.wara.bgElevated
                  : action.color + "18",
                borderColor: action.comingSoon
                  ? Colors.wara.border
                  : action.color + "40",
              },
            ]}
          >
            <Animated.View style={iconStyle}>
              <Ionicons
                name={action.icon as any}
                size={26}
                color={action.comingSoon ? Colors.wara.textSecondary : action.color}
              />
            </Animated.View>
          </View>
          <Text
            style={[
              styles.quickActionLabel,
              action.comingSoon && { color: Colors.wara.textSecondary },
            ]}
          >
            {action.label}
          </Text>
          {action.comingSoon && (
            <View style={styles.soonBadge}>
              <Text style={styles.soonText}>Bientôt</Text>
            </View>
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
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
    color: Colors.wara.textPrimary,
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
    color: "#888",
    comingSoon: true,
    onPress: () => {},
  },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { userName, userNeighborhood, updateNeighborhood } = useUser();
  const [showNeighborhoods, setShowNeighborhoods] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1200));
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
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
        contentContainerStyle={{ paddingBottom: bottomPadding + 140 }}
      >
        <View style={{ paddingTop: topPadding }}>
          <LinearGradient
            colors={["#F5E5E5", "#FAF0F0", Colors.wara.bgPrimary]}
            locations={[0, 0.55, 1]}
            style={styles.heroGradient}
          >
            <View style={styles.redAccentBar} />

            <View style={styles.headerTop}>
              <View style={styles.greetingArea}>
                <Animated.Text entering={FadeIn.delay(50)} style={styles.greetingEyebrow}>
                  Bonjour
                </Animated.Text>
                <Animated.Text
                  entering={FadeInDown.delay(80).springify()}
                  style={styles.greetingName}
                >
                  {userName}
                </Animated.Text>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowNeighborhoods(!showNeighborhoods);
                  }}
                  style={styles.locationRow}
                >
                  <Ionicons name="location" size={13} color={Colors.wara.accentGold} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {userNeighborhood}
                  </Text>
                  <Ionicons
                    name={showNeighborhoods ? "chevron-up" : "chevron-down"}
                    size={13}
                    color={Colors.wara.textSecondary}
                  />
                </Pressable>
              </View>

              <Animated.View entering={ZoomIn.delay(120).springify()}>
                <Pressable
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={styles.notifButton}
                >
                  <Ionicons name="notifications-outline" size={22} color={Colors.wara.textPrimary} />
                  <View style={styles.notifDot} />
                </Pressable>
              </Animated.View>
            </View>

            {showNeighborhoods && (
              <Animated.View
                entering={FadeInDown.springify().damping(20)}
                style={styles.neighborhoodDropdown}
              >
                {NEIGHBORHOODS.map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => {
                      updateNeighborhood(n + ", Ouagadougou");
                      setShowNeighborhoods(false);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={({ pressed }) => [
                      styles.neighborhoodItem,
                      pressed && { backgroundColor: Colors.wara.bgElevated },
                    ]}
                  >
                    <Ionicons name="location-outline" size={15} color={Colors.wara.accentGold} />
                    <Text style={styles.neighborhoodText}>{n}</Text>
                  </Pressable>
                ))}
              </Animated.View>
            )}

            <Animated.View
              entering={FadeInDown.delay(120).springify()}
              style={[
                styles.searchBar,
                { borderColor: searchFocused ? Colors.wara.accentGold : Colors.wara.border },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={18}
                color={searchFocused ? Colors.wara.accentGold : Colors.wara.textSecondary}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Que voulez-vous aujourd'hui ?"
                placeholderTextColor={Colors.wara.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              {searchQuery ? (
                <Pressable
                  onPress={() => {
                    setSearchQuery("");
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Ionicons name="close-circle" size={18} color={Colors.wara.textSecondary} />
                </Pressable>
              ) : null}
            </Animated.View>
          </LinearGradient>
        </View>

        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((action, i) => (
            <QuickActionButton key={action.id} action={action} index={i} />
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(180).springify()}>
          <Pressable
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            style={styles.promoBanner}
          >
            <LinearGradient
              colors={[Colors.wara.accentGold, "#5C0100"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.promoBannerGradient}
            >
              <View style={styles.promoContent}>
                <View style={styles.promoTexts}>
                  <Text style={styles.promoEyebrow}>Offre de bienvenue</Text>
                  <Text style={styles.promoTitle}>500 FCFA offerts</Text>
                  <Text style={styles.promoDesc}>sur votre 1ère commande</Text>
                </View>
                <View style={styles.promoIconWrap}>
                  <Ionicons name="gift-outline" size={44} color="rgba(255,255,255,0.85)" />
                </View>
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.sectionTitle}>
              Restaurants proches
            </Animated.Text>
            <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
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
              <View style={{ paddingHorizontal: 20, gap: 12 }}>
                {filteredRestaurants.map((r, i) => (
                  <RestaurantCard key={r.id} restaurant={r} index={i} />
                ))}
              </View>
            )
          ) : (
            <FlatList
              data={RESTAURANTS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              renderItem={({ item, index }) => (
                <RestaurantCard restaurant={item} index={index} />
              )}
              scrollEnabled={!!RESTAURANTS.length}
            />
          )}
        </View>

        <View style={[styles.section, { marginTop: 8 }]}>
          <View style={styles.sectionHeader}>
            <Animated.Text entering={FadeInDown.delay(250).springify()} style={styles.sectionTitle}>
              Populaire en ce moment
            </Animated.Text>
          </View>
          <View style={styles.dishList}>
            {popularDishes.map((dish, i) => (
              <PopularDishCard key={dish.id} item={dish} index={i} />
            ))}
          </View>
        </View>
      </ScrollView>

      <FloatingCartButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  heroGradient: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 20,
    gap: 18,
    position: "relative",
    overflow: "hidden",
  },
  redAccentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.wara.accentGold,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greetingArea: {
    gap: 2,
  },
  greetingEyebrow: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
    letterSpacing: 0.5,
  },
  greetingName: {
    fontFamily: "Syne_800ExtraBold",
    fontSize: 42,
    color: Colors.wara.textPrimary,
    lineHeight: 48,
    letterSpacing: -1,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
  },
  locationText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
    maxWidth: 200,
  },
  notifButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.wara.border,
    position: "relative",
  },
  notifDot: {
    position: "absolute",
    top: 11,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.wara.accentGold,
    borderWidth: 1.5,
    borderColor: Colors.wara.bgCard,
  },
  neighborhoodDropdown: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
  },
  neighborhoodItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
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
    paddingVertical: 13,
    gap: 10,
    borderWidth: 1.5,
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
    gap: 10,
    justifyContent: "space-between",
  },
  quickActionItem: {
    flex: 1,
    alignItems: "center",
  },
  quickActionPressable: {
    alignItems: "center",
    gap: 8,
    position: "relative",
    width: "100%",
  },
  quickActionIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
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
    top: -5,
    right: 2,
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 6,
    paddingHorizontal: 5,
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
    marginBottom: 4,
    borderRadius: 20,
    overflow: "hidden",
  },
  promoBannerGradient: {
    padding: 22,
  },
  promoContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  promoTexts: {
    gap: 2,
  },
  promoEyebrow: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  promoTitle: {
    fontFamily: "Syne_800ExtraBold",
    fontSize: 28,
    color: "#fff",
    lineHeight: 34,
  },
  promoDesc: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  promoIconWrap: {
    opacity: 0.9,
  },
  section: {
    paddingTop: 20,
    gap: 14,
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
    letterSpacing: -0.3,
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
    position: "relative",
  },
  cardGlow: {
    position: "absolute",
    inset: 0,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.wara.accentGold,
    zIndex: 10,
  },
  restaurantImageContainer: {
    height: 160,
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
    color: "#fff",
  },
  closedOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(8,8,8,0.7)",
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
    top: 10,
    right: 10,
    backgroundColor: "rgba(8,8,8,0.75)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  deliveryTimeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: Colors.wara.textSecondary,
  },
  restaurantNameOnImage: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 50,
    gap: 2,
  },
  restaurantNameLarge: {
    fontFamily: "Syne_700Bold",
    fontSize: 19,
    color: "#fff",
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  restaurantCuisineSmall: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.65)",
  },
  restaurantInfo: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  restaurantMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
  },
  ratingChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.wara.accentGold + "18",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 11,
    color: Colors.wara.accentGold,
  },
  reviewCount: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.wara.textSecondary,
  },
  metaSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.wara.border,
  },
  deliveryFeeText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.wara.textSecondary,
  },
  minOrderText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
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
  dishImageContainer: {
    position: "relative",
  },
  dishImage: {
    width: 90,
    height: 90,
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
    letterSpacing: -0.2,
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
    width: 32,
    height: 32,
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
  floatingCartWrapper: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 100,
  },
  floatingCartBtn: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: Colors.wara.accentGold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  floatingCartGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 10,
  },
  floatingCartBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  floatingCartCount: {
    fontFamily: "Syne_700Bold",
    fontSize: 14,
    color: "#fff",
  },
  floatingCartLabel: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: "#fff",
    flex: 1,
  },
  floatingCartTotal: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: "#fff",
  },
});
