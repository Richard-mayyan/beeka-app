import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useCart } from "@/src/context/CartContext";
import { useOrders } from "@/src/context/OrderContext";
import { useUser } from "@/src/context/UserContext";
import { formatFCFA, LIVREURS } from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const PAYMENT_METHODS = [
  { id: "orange", label: "Orange Money", icon: "phone-portrait-outline" as const, color: "#FF6200" },
  { id: "moov", label: "Moov Money", icon: "phone-portrait-outline" as const, color: "#0080C8" },
  { id: "cash", label: "Espèces", icon: "cash-outline" as const, color: Colors.wara.success },
];

function CartItemRow({ item }: { item: any }) {
  const { updateQuantity, removeItem } = useCart();
  return (
    <Animated.View entering={FadeInDown.springify()} style={styles.cartItemRow}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName}>{item.name}</Text>
        <Text style={styles.cartItemPrice}>{formatFCFA(item.price)}</Text>
      </View>
      <View style={styles.qtyControl}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            updateQuantity(item.id, item.quantity - 1);
          }}
          style={styles.qtyBtn}
        >
          <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove"} size={16} color={item.quantity === 1 ? Colors.wara.accentTerracotta : Colors.wara.textPrimary} />
        </Pressable>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            updateQuantity(item.id, item.quantity + 1);
          }}
          style={[styles.qtyBtn, { backgroundColor: Colors.wara.accentGold }]}
        >
          <Ionicons name="add" size={16} color={Colors.wara.bgPrimary} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { items, total, deliveryFee, restaurantName, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const { userNeighborhood } = useUser();
  const [notes, setNotes] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("orange");
  const [isPlacing, setIsPlacing] = useState(false);
  const orderTotal = total + deliveryFee;

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setIsPlacing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await new Promise((r) => setTimeout(r, 1200));

    const order = placeOrder({
      restaurantName,
      restaurantId: items[0]?.restaurantId ?? "",
      items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
      total: orderTotal,
      status: "confirmed",
      address: userNeighborhood,
      livreur: LIVREURS[Math.floor(Math.random() * LIVREURS.length)],
    });

    clearCart();
    setIsPlacing(false);
    router.replace({ pathname: "/tracking/[id]", params: { id: order.id } });
  };

  if (items.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.wara.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Mon panier</Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="cart-outline" size={64} color={Colors.wara.textSecondary} />
          <Text style={styles.emptyTitle}>Votre panier est vide</Text>
          <Text style={styles.emptySubtitle}>Ajoutez des plats pour commander</Text>
          <Pressable onPress={() => router.back()} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Explorer les restaurants</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.wara.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Mon panier</Text>
          <Text style={styles.restaurantName}>{restaurantName}</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Articles</Text>
            {items.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Adresse de livraison</Text>
            <View style={styles.addressCard}>
              <Ionicons name="location" size={20} color={Colors.wara.accentGold} />
              <View style={{ flex: 1 }}>
                <Text style={styles.addressText}>{userNeighborhood}</Text>
                <Text style={styles.addressSubtext}>Adresse principale</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.wara.textSecondary} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes de commande</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Sans piment, extra sauce..."
              placeholderTextColor={Colors.wara.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Moyen de paiement</Text>
            {PAYMENT_METHODS.map((method) => (
              <Pressable
                key={method.id}
                onPress={() => {
                  setSelectedPayment(method.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[styles.paymentOption, selectedPayment === method.id && { borderColor: method.color }]}
              >
                <View style={[styles.paymentIcon, { backgroundColor: method.color + "20" }]}>
                  <Ionicons name={method.icon} size={22} color={method.color} />
                </View>
                <Text style={styles.paymentLabel}>{method.label}</Text>
                <View style={[styles.paymentRadio, selectedPayment === method.id && { borderColor: method.color }]}>
                  {selectedPayment === method.id && (
                    <View style={[styles.paymentRadioFill, { backgroundColor: method.color }]} />
                  )}
                </View>
              </Pressable>
            ))}
          </View>

          <View style={[styles.section, styles.priceBreakdown]}>
            <Text style={styles.sectionTitle}>Récapitulatif</Text>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Sous-total</Text>
              <Text style={styles.priceValue}>{formatFCFA(total)}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Livraison</Text>
              <Text style={styles.priceValue}>{formatFCFA(deliveryFee)}</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatFCFA(orderTotal)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.ctaContainer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable
            onPress={handlePlaceOrder}
            disabled={isPlacing}
            style={({ pressed }) => [styles.orderBtn, { opacity: pressed || isPlacing ? 0.85 : 1 }]}
          >
            <LinearGradient
              colors={[Colors.wara.accentGold, "#E8960A"]}
              style={styles.orderBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {isPlacing ? (
                <Text style={styles.orderBtnText}>Confirmation en cours...</Text>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color={Colors.wara.bgPrimary} />
                  <Text style={styles.orderBtnText}>Commander maintenant</Text>
                  <Text style={styles.orderBtnPrice}>{formatFCFA(orderTotal)}</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 22,
    color: Colors.wara.textPrimary,
    flex: 1,
  },
  restaurantName: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.accentGold,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.textPrimary,
  },
  cartItemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  cartItemInfo: {
    flex: 1,
    gap: 4,
  },
  cartItemName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  cartItemPrice: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.accentGold,
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 10,
    padding: 4,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 15,
    color: Colors.wara.textPrimary,
    minWidth: 22,
    textAlign: "center",
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  addressText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  addressSubtext: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
    marginTop: 2,
  },
  notesInput: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    padding: 14,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textPrimary,
    minHeight: 80,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1.5,
    borderColor: Colors.wara.border,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  paymentLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.textPrimary,
    flex: 1,
  },
  paymentRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.wara.border,
    alignItems: "center",
    justifyContent: "center",
  },
  paymentRadioFill: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  priceBreakdown: {
    borderBottomWidth: 0,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  priceLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textSecondary,
  },
  priceValue: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.textPrimary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.wara.border,
    marginTop: 8,
    paddingTop: 12,
  },
  totalLabel: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.textPrimary,
  },
  totalValue: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 18,
    color: Colors.wara.accentGold,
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
  orderBtn: {
    borderRadius: 16,
    overflow: "hidden",
  },
  orderBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 24,
    gap: 10,
  },
  orderBtnText: {
    fontFamily: "Syne_700Bold",
    fontSize: 17,
    color: Colors.wara.bgPrimary,
    flex: 1,
  },
  orderBtnPrice: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 15,
    color: Colors.wara.bgPrimary,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 32,
  },
  emptyTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 22,
    color: Colors.wara.textPrimary,
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textSecondary,
    textAlign: "center",
  },
  emptyBtn: {
    backgroundColor: Colors.wara.accentGold,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  emptyBtnText: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.bgPrimary,
  },
});
