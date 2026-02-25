import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Dimensions,
  FlatList,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  FadeInDown,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useCart } from "@/src/context/CartContext";
import {
  RESTAURANTS,
  MENU_ITEMS,
  getMenuForRestaurant,
  getRestaurantById,
  formatFCFA,
  MenuItem,
} from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");
const HERO_HEIGHT = 280;

function AddButton({ item, restaurantId, restaurantName }: { item: MenuItem; restaurantId: string; restaurantName: string }) {
  const { items, addItem, updateQuantity } = useCart();
  const cartItem = items.find((i) => i.id === item.id);
  const scale = useSharedValue(1);
  const bgScale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const bgStyle = useAnimatedStyle(() => ({ transform: [{ scale: bgScale.value }] }));

  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(withSpring(1.3), withSpring(1));
    bgScale.value = withSequence(withSpring(1.15), withSpring(1));
    addItem(item, restaurantId, restaurantName);
  };

  if (cartItem && cartItem.quantity > 0) {
    return (
      <View style={styles.quantityControl}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            updateQuantity(item.id, cartItem.quantity - 1);
          }}
          style={styles.qtyButton}
        >
          <Ionicons name="remove" size={16} color={Colors.wara.textPrimary} />
        </Pressable>
        <Text style={styles.qtyText}>{cartItem.quantity}</Text>
        <Pressable
          onPress={handleAdd}
          style={[styles.qtyButton, { backgroundColor: Colors.wara.accentGold }]}
        >
          <Ionicons name="add" size={16} color={Colors.wara.bgPrimary} />
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View style={bgStyle}>
      <Pressable onPress={handleAdd} style={styles.addButton}>
        <Animated.View style={animStyle}>
          <Ionicons name="add" size={20} color={Colors.wara.bgPrimary} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function MenuItemCard({ item, restaurantId, restaurantName, index }: { item: MenuItem; restaurantId: string; restaurantName: string; index: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()} style={styles.menuItemCard}>
      <View style={styles.menuItemInfo}>
        <View style={styles.menuItemTexts}>
          {item.isPopular && (
            <View style={styles.itemPopularBadge}>
              <Text style={styles.itemPopularText}>Populaire</Text>
            </View>
          )}
          <Text style={styles.menuItemName}>{item.name}</Text>
          <Text style={styles.menuItemDesc} numberOfLines={2}>{item.description}</Text>
          <Text style={styles.menuItemPrice}>{formatFCFA(item.price)}</Text>
        </View>
      </View>
      <View style={styles.menuItemRight}>
        <Image source={{ uri: item.image }} style={styles.menuItemImage} />
        <AddButton item={item} restaurantId={restaurantId} restaurantName={restaurantName} />
      </View>
    </Animated.View>
  );
}

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const restaurant = getRestaurantById(id);
  const menuItems = getMenuForRestaurant(id);
  const { itemCount, total, restaurantId } = useCart();
  const [activeCategory, setActiveCategory] = useState("Populaires");
  const scrollY = useSharedValue(0);

  const categories = restaurant?.categories ?? ["Populaires"];

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const heroStyle = useAnimatedStyle(() => {
    const scale = interpolate(scrollY.value, [-100, 0], [1.3, 1], Extrapolation.CLAMP);
    const translateY = interpolate(scrollY.value, [0, HERO_HEIGHT], [0, -HERO_HEIGHT * 0.5], Extrapolation.CLAMP);
    return { transform: [{ scale }, { translateY }] };
  });

  const headerBgStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [HERO_HEIGHT - 80, HERO_HEIGHT - 20], [0, 1], Extrapolation.CLAMP);
    return { opacity };
  });

  const filteredItems =
    activeCategory === "Tout"
      ? menuItems
      : menuItems.filter((i) => i.category === activeCategory || (activeCategory === "Populaires" && i.isPopular));

  if (!restaurant) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ color: Colors.wara.textPrimary }}>Restaurant introuvable</Text>
      </View>
    );
  }

  const showCartBar = itemCount > 0 && restaurantId === restaurant.id;

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.headerBg, headerBgStyle, { paddingTop: insets.top }]} />

      <Pressable
        onPress={() => router.back()}
        style={[styles.backBtn, { top: insets.top + 12, backgroundColor: "rgba(246,246,246,0.88)" }]}
      >
        <Ionicons name="arrow-back" size={22} color={Colors.wara.textPrimary} />
      </Pressable>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: showCartBar ? 100 : 40 }}
      >
        <View style={{ height: HERO_HEIGHT, overflow: "hidden" }}>
          <Animated.View style={[{ height: HERO_HEIGHT, width }, heroStyle]}>
            <Image source={{ uri: restaurant.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient
              colors={["transparent", "rgba(15,26,20,0.9)"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0.4 }}
              end={{ x: 0, y: 1 }}
            />
          </Animated.View>
          <View style={[styles.heroInfo, { bottom: 20 }]}>
            <Text style={styles.restaurantTitle}>{restaurant.name}</Text>
            <Text style={styles.restaurantSubtitle}>{restaurant.cuisine}</Text>
          </View>
        </View>

        <View style={styles.infoStrip}>
          <View style={styles.infoChip}>
            <Ionicons name="star" size={14} color={Colors.wara.accentGold} />
            <Text style={styles.infoChipText}>{restaurant.rating} ({restaurant.reviewCount})</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoChip}>
            <Ionicons name="time-outline" size={14} color={Colors.wara.textSecondary} />
            <Text style={styles.infoChipText}>{restaurant.deliveryTime}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoChip}>
            <Ionicons name="bicycle-outline" size={14} color={Colors.wara.textSecondary} />
            <Text style={styles.infoChipText}>{formatFCFA(restaurant.deliveryFee)}</Text>
          </View>
        </View>

        <View style={styles.minOrderNote}>
          <Ionicons name="information-circle-outline" size={14} color={Colors.wara.textSecondary} />
          <Text style={styles.minOrderText}>
            Commande minimum: {formatFCFA(restaurant.minOrder)}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabs}
        >
          {["Tout", ...categories].map((cat) => (
            <Pressable
              key={cat}
              onPress={() => {
                setActiveCategory(cat);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.categoryTab, activeCategory === cat && styles.categoryTabActive]}
            >
              <Text style={[styles.categoryTabText, activeCategory === cat && styles.categoryTabTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.menuList}>
          {filteredItems.length === 0 ? (
            <View style={styles.emptyMenu}>
              <Ionicons name="restaurant-outline" size={40} color={Colors.wara.textSecondary} />
              <Text style={styles.emptyMenuText}>Aucun plat dans cette catégorie</Text>
            </View>
          ) : (
            filteredItems.map((item, index) => (
              <MenuItemCard
                key={item.id}
                item={item}
                restaurantId={restaurant.id}
                restaurantName={restaurant.name}
                index={index}
              />
            ))
          )}
        </View>
      </Animated.ScrollView>

      {showCartBar && (
        <Pressable
          onPress={() => router.push("/cart")}
          style={[styles.cartBar, { bottom: insets.bottom + 16 }]}
        >
          <LinearGradient
            colors={[Colors.wara.accentGold, "#E8960A"]}
            style={styles.cartBarGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount}</Text>
            </View>
            <Text style={styles.cartBarText}>Voir mon panier</Text>
            <Text style={styles.cartBarTotal}>{formatFCFA(total)}</Text>
          </LinearGradient>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  headerBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: Colors.wara.bgPrimary,
    zIndex: 10,
  },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(15,26,20,0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
  heroInfo: {
    position: "absolute",
    left: 20,
    right: 20,
    gap: 4,
  },
  restaurantTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 30,
    color: Colors.wara.textPrimary,
  },
  restaurantSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textSecondary,
  },
  infoStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.wara.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
  },
  infoChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
    justifyContent: "center",
  },
  infoChipText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textPrimary,
  },
  infoDivider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.wara.border,
  },
  minOrderNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.wara.bgPrimary,
  },
  minOrderText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  categoryTabs: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.wara.bgCard,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  categoryTabActive: {
    backgroundColor: Colors.wara.accentGold,
    borderColor: Colors.wara.accentGold,
  },
  categoryTabText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  categoryTabTextActive: {
    color: Colors.wara.bgPrimary,
  },
  menuList: {
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 12,
  },
  menuItemCard: {
    flexDirection: "row",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemTexts: {
    gap: 4,
  },
  itemPopularBadge: {
    backgroundColor: Colors.wara.accentGold + "20",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  itemPopularText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 10,
    color: Colors.wara.accentGold,
  },
  menuItemName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 15,
    color: Colors.wara.textPrimary,
    lineHeight: 20,
  },
  menuItemDesc: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
    lineHeight: 17,
  },
  menuItemPrice: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.accentGold,
    marginTop: 4,
  },
  menuItemRight: {
    alignItems: "center",
    gap: 8,
  },
  menuItemImage: {
    width: 90,
    height: 80,
    borderRadius: 12,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.wara.accentGold,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 10,
    padding: 4,
  },
  qtyButton: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.textPrimary,
    minWidth: 20,
    textAlign: "center",
  },
  emptyMenu: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyMenuText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    color: Colors.wara.textSecondary,
    textAlign: "center",
  },
  cartBar: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 16,
    overflow: "hidden",
  },
  cartBarGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 12,
  },
  cartBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(15,26,20,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: {
    fontFamily: "Syne_700Bold",
    fontSize: 14,
    color: Colors.wara.bgPrimary,
  },
  cartBarText: {
    flex: 1,
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.bgPrimary,
  },
  cartBarTotal: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.bgPrimary,
  },
});
