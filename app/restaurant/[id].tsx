import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Dimensions,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useCart } from "@/src/context/CartContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import { RESTAURANTS, MENU_ITEMS, formatFCFA } from "@/src/data/mock";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const HEADER_HEIGHT = 280;

const createStyles = (C: WARAColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bgPrimary },
    heroImage: { width, height: HEADER_HEIGHT, position: "absolute", top: 0 },
    backBtn: {
      position: "absolute", zIndex: 30,
      width: 42, height: 42, borderRadius: 21,
      backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center",
    },
    infoCard: {
      backgroundColor: C.bgPrimary, borderTopLeftRadius: 28, borderTopRightRadius: 28,
      paddingTop: 24, paddingHorizontal: 20, gap: 12,
    },
    name: { fontFamily: "Syne_800ExtraBold", fontSize: 28, color: C.textPrimary },
    cuisine: { fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textSecondary },
    statsRow: { flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" },
    statChip: {
      flexDirection: "row", alignItems: "center", gap: 5,
      backgroundColor: C.bgCard, paddingHorizontal: 10, paddingVertical: 6,
      borderRadius: 20, borderWidth: 1, borderColor: C.border,
    },
    statText: { fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary },
    statValue: { fontFamily: "SpaceMono_400Regular", fontSize: 13, color: C.textPrimary },
    menuTitle: {
      fontFamily: "Syne_700Bold", fontSize: 22, color: C.textPrimary,
      paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12,
    },
    menuItem: {
      backgroundColor: C.bgCard, borderRadius: 16, overflow: "hidden",
      borderWidth: 1, borderColor: C.border, marginHorizontal: 20, marginBottom: 12,
      flexDirection: "row", alignItems: "center",
    },
    menuItemImage: { width: 100, height: 100 },
    menuItemInfo: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
    menuItemName: { fontFamily: "Syne_600SemiBold", fontSize: 16, color: C.textPrimary },
    menuItemDesc: { fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary, lineHeight: 18 },
    menuItemBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    menuItemPrice: { fontFamily: "SpaceMono_400Regular", fontSize: 15, color: C.accentGold },
    addButtonInactive: {
      width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center",
      backgroundColor: C.bgElevated, borderWidth: 1, borderColor: C.border,
    },
    addButtonActive: {
      width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center",
      backgroundColor: C.accentGold,
    },
    qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    qtyBtn: {
      width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center",
      backgroundColor: C.bgElevated, borderWidth: 1, borderColor: C.border,
    },
    qtyBtnGold: { backgroundColor: C.accentGold, borderColor: C.accentGold },
    qtyText: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.accentGold, minWidth: 20, textAlign: "center" },
    bottomCart: {
      position: "absolute", bottom: 0, left: 0, right: 0,
      padding: 20, backgroundColor: C.bgPrimary,
      borderTopWidth: 1, borderTopColor: C.border,
    },
    cartBtn: {
      height: 58, borderRadius: 18, flexDirection: "row",
      alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 20, backgroundColor: C.accentGold,
    },
    cartBtnBadge: {
      width: 32, height: 32, borderRadius: 10,
      backgroundColor: "rgba(0,0,0,0.15)", alignItems: "center", justifyContent: "center",
    },
    cartBtnText: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.bgPrimary },
    cartBtnTotal: { fontFamily: "SpaceMono_400Regular", fontSize: 14, color: C.bgPrimary, opacity: 0.85 },
  });

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { C } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const { items: cartItems, addItem, removeItem } = useCart();
  const scrollY = useSharedValue(0);

  const restaurant = RESTAURANTS.find((r) => r.id === id);
  const menuItems = MENU_ITEMS.filter((m) => m.restaurantId === id);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const headerAnimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 150], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [0, 150], [0, -60], Extrapolation.CLAMP) }],
  }));

  const backBtnTop = insets.top + 12;
  const totalItemCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);

  const getItemQty = (itemId: string) => cartItems.find((i) => i.id === itemId)?.quantity ?? 0;

  if (!restaurant) return null;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, height: HEADER_HEIGHT, zIndex: 1 },
          headerAnimStyle,
        ]}
      >
        <Image source={{ uri: restaurant.image }} style={styles.heroImage} resizeMode="cover" />
        <LinearGradient
          colors={["transparent", "transparent", C.bgPrimary]}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFillObject}
        />
      </Animated.View>

      <Pressable onPress={() => router.back()} style={[styles.backBtn, { top: backBtnTop, left: 20 }]}>
        <Ionicons name="arrow-back" size={22} color="white" />
      </Pressable>

      {totalItemCount > 0 && (
        <Animated.View
          entering={FadeInDown.springify()}
          style={{
            position: "absolute", top: backBtnTop, right: 20, zIndex: 30,
            flexDirection: "row", alignItems: "center", gap: 8,
            paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22,
            backgroundColor: C.accentGold,
          }}
        >
          <View style={styles.cartBtnBadge}>
            <Text style={{ fontFamily: "Syne_700Bold", fontSize: 13, color: C.bgPrimary }}>
              {totalItemCount}
            </Text>
          </View>
          <Ionicons name="cart" size={16} color={C.bgPrimary} />
        </Animated.View>
      )}

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: HEADER_HEIGHT - 28,
          paddingBottom: totalItemCount > 0 ? 140 : 80,
        }}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.infoCard}>
          <Text style={styles.name}>{restaurant.name}</Text>
          <Text style={styles.cuisine}>{restaurant.cuisine}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <Ionicons name="star" size={14} color={C.accentGold} />
              <Text style={styles.statValue}>{restaurant.rating}</Text>
            </View>
            <View style={styles.statChip}>
              <Ionicons name="time-outline" size={14} color={C.textSecondary} />
              <Text style={styles.statText}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={styles.statChip}>
              <Ionicons name="bicycle-outline" size={14} color={C.textSecondary} />
              <Text style={styles.statText}>{formatFCFA(restaurant.deliveryFee)}</Text>
            </View>
            <View
              style={[
                styles.statChip,
                {
                  backgroundColor: restaurant.isOpen ? C.success + "20" : C.border + "40",
                  borderColor: restaurant.isOpen ? C.success + "40" : C.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: "DMSans_700Bold", fontSize: 13,
                  color: restaurant.isOpen ? C.success : C.textSecondary,
                }}
              >
                {restaurant.isOpen ? "Ouvert" : "Fermé"}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.menuTitle}>Menu</Text>

        {menuItems.map((item, index) => {
          const qty = getItemQty(item.id);
          return (
            <Animated.View key={item.id} entering={FadeInDown.delay(index * 60).springify()}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  addItem({
                    id: item.id, name: item.name, price: item.price,
                    restaurantId: item.restaurantId, restaurantName: restaurant.name,
                  });
                }}
                style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.85 }]}
              >
                <Image source={{ uri: item.image }} style={styles.menuItemImage} resizeMode="cover" />
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemName}>{item.name}</Text>
                  <Text style={styles.menuItemDesc} numberOfLines={2}>{item.description}</Text>
                  <View style={styles.menuItemBottom}>
                    <Text style={styles.menuItemPrice}>{formatFCFA(item.price)}</Text>
                    {qty === 0 ? (
                      <Pressable
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          addItem({ id: item.id, name: item.name, price: item.price, restaurantId: item.restaurantId, restaurantName: restaurant.name });
                        }}
                        style={styles.addButtonInactive}
                      >
                        <Ionicons name="add" size={20} color={C.textPrimary} />
                      </Pressable>
                    ) : (
                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); removeItem(item.id); }}
                          style={styles.qtyBtn}
                        >
                          <Ionicons name="remove" size={16} color={C.textPrimary} />
                        </Pressable>
                        <Text style={styles.qtyText}>{qty}</Text>
                        <Pressable
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            addItem({ id: item.id, name: item.name, price: item.price, restaurantId: item.restaurantId, restaurantName: restaurant.name });
                          }}
                          style={[styles.qtyBtn, styles.qtyBtnGold]}
                        >
                          <Ionicons name="add" size={16} color={C.bgPrimary} />
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </Animated.ScrollView>

      {totalItemCount > 0 && (
        <Animated.View
          entering={FadeInDown.springify()}
          style={[styles.bottomCart, { paddingBottom: insets.bottom + 12 }]}
        >
          <Pressable
            onPress={() => router.push("/cart")}
            style={({ pressed }) => [styles.cartBtn, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.cartBtnBadge}>
              <Text style={styles.cartBtnText}>{totalItemCount}</Text>
            </View>
            <Text style={styles.cartBtnText}>Voir mon panier</Text>
            <Text style={styles.cartBtnTotal}>{formatFCFA(totalPrice)}</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}
