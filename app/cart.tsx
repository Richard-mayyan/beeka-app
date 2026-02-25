import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useCart } from "@/src/context/CartContext";
import { useOrders } from "@/src/context/OrderContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import { formatFCFA } from "@/src/data/mock";
import { Ionicons } from "@expo/vector-icons";

const PAYMENT_METHODS = [
  { id: "orange", label: "Orange Money", icon: "phone-portrait-outline" as const, color: "#FF6B00" },
  { id: "moov", label: "Moov Money", icon: "phone-portrait-outline" as const, color: "#0080FF" },
  { id: "cash", label: "Espèces", icon: "cash-outline" as const, color: "#4CAF7D" },
];

const createStyles = (C: WARAColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: C.bgPrimary },
    header: {
      flexDirection: "row", alignItems: "center", gap: 14,
      paddingHorizontal: 20, paddingBottom: 16,
      borderBottomWidth: 1, borderBottomColor: C.border,
    },
    backBtn: {
      width: 42, height: 42, borderRadius: 21,
      backgroundColor: C.bgCard, alignItems: "center", justifyContent: "center",
      borderWidth: 1, borderColor: C.border,
    },
    headerTitle: { fontFamily: "Syne_700Bold", fontSize: 24, color: C.textPrimary },
    section: { padding: 20, borderBottomWidth: 1, borderBottomColor: C.border, gap: 14 },
    sectionTitle: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textPrimary },
    cartItemRow: {
      flexDirection: "row", alignItems: "center", gap: 12,
      backgroundColor: C.bgCard, borderRadius: 14, padding: 12,
      borderWidth: 1, borderColor: C.border,
    },
    itemName: { fontFamily: "DMSans_500Medium", fontSize: 15, color: C.textPrimary, flex: 1 },
    itemPrice: { fontFamily: "SpaceMono_400Regular", fontSize: 14, color: C.accentGold },
    qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    qtyBtn: {
      width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center",
      backgroundColor: C.bgElevated, borderWidth: 1, borderColor: C.border,
    },
    qtyText: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.textPrimary, minWidth: 24, textAlign: "center" },
    deleteBtn: {
      width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center",
      backgroundColor: C.accentTerracotta + "15",
    },
    addressInput: {
      backgroundColor: C.bgCard, borderRadius: 14, borderWidth: 1, borderColor: C.border,
      padding: 14, fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textPrimary,
      minHeight: 80, textAlignVertical: "top",
    },
    paymentOption: {
      flexDirection: "row", alignItems: "center", gap: 12,
      backgroundColor: C.bgCard, borderRadius: 14, padding: 14,
      borderWidth: 1.5, borderColor: C.border,
    },
    paymentLabel: { fontFamily: "DMSans_500Medium", fontSize: 15, color: C.textPrimary, flex: 1 },
    summaryCard: {
      backgroundColor: C.bgCard, borderRadius: 16, padding: 16,
      borderWidth: 1, borderColor: C.border, gap: 10,
    },
    summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    summaryLabel: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary },
    summaryValue: { fontFamily: "DMSans_500Medium", fontSize: 14, color: C.textPrimary },
    summaryDivider: { height: 1, backgroundColor: C.border },
    summaryTotalLabel: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.textPrimary },
    summaryTotalValue: { fontFamily: "SpaceMono_400Regular", fontSize: 18, color: C.accentGold },
    footer: {
      position: "absolute", bottom: 0, left: 0, right: 0,
      padding: 20, backgroundColor: C.bgPrimary,
      borderTopWidth: 1, borderTopColor: C.border,
    },
    orderBtn: {
      height: 58, borderRadius: 18, alignItems: "center",
      justifyContent: "center", flexDirection: "row", gap: 10,
    },
    orderBtnText: { fontFamily: "Syne_700Bold", fontSize: 18, color: "white" },
    emptyState: { alignItems: "center", paddingTop: 80, gap: 16 },
    emptyText: { fontFamily: "Syne_700Bold", fontSize: 20, color: C.textPrimary },
    emptySubtitle: { fontFamily: "DMSans_400Regular", fontSize: 15, color: C.textSecondary, textAlign: "center" },
  });

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { C } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const { items, addItem, removeItem, clearCart } = useCart();
  const { addOrder } = useOrders();
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("orange");
  const [isOrdering, setIsOrdering] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = items.length > 0 ? 500 : 0;
  const total = subtotal + deliveryFee;
  const canOrder = items.length > 0 && deliveryAddress.trim().length > 5;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleOrder = async () => {
    if (!canOrder) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsOrdering(true);
    await new Promise((r) => setTimeout(r, 1500));

    const restaurantName = items[0]?.restaurantName ?? "Restaurant";
    const orderId = addOrder({
      restaurantName,
      restaurantId: items[0]?.restaurantId ?? "1",
      items: items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price })),
      total,
      deliveryAddress,
      paymentMethod: selectedPayment,
      status: "confirmed",
    });

    clearCart();
    setIsOrdering(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace({ pathname: "/tracking/[id]", params: { id: orderId } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle}>Mon panier</Text>
          {items.length > 0 && (
            <Pressable
              onPress={() => { Alert.alert("Vider le panier", "Supprimer tous les articles ?", [{ text: "Annuler", style: "cancel" }, { text: "Vider", style: "destructive", onPress: clearCart }]); }}
              style={{ marginLeft: "auto" }}
            >
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 14, color: C.accentTerracotta }}>Vider</Text>
            </Pressable>
          )}
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={64} color={C.textSecondary} />
            <Text style={styles.emptyText}>Panier vide</Text>
            <Text style={styles.emptySubtitle}>Ajoutez des plats pour continuer</Text>
            <Pressable onPress={() => router.back()} style={{ backgroundColor: C.accentGold, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 }}>
              <Text style={{ fontFamily: "Syne_700Bold", fontSize: 16, color: C.bgPrimary }}>Explorer les menus</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 140 }}
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="automatic"
          >
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Articles ({items.length})</Text>
              {items.map((item, index) => (
                <Animated.View
                  key={item.id}
                  entering={FadeInDown.delay(index * 60).springify()}
                  exiting={FadeOutUp.springify()}
                  style={styles.cartItemRow}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemPrice}>{formatFCFA(item.price * item.quantity)}</Text>
                  </View>
                  <View style={styles.qtyRow}>
                    <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); removeItem(item.id); }} style={styles.qtyBtn}>
                      <Ionicons name="remove" size={16} color={C.textPrimary} />
                    </Pressable>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); addItem({ id: item.id, name: item.name, price: item.price, restaurantId: item.restaurantId, restaurantName: item.restaurantName }); }} style={[styles.qtyBtn, { backgroundColor: C.accentGold, borderColor: C.accentGold }]}>
                      <Ionicons name="add" size={16} color={C.bgPrimary} />
                    </Pressable>
                  </View>
                  <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); clearCart(); }} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={18} color={C.accentTerracotta} />
                  </Pressable>
                </Animated.View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Adresse de livraison</Text>
              <TextInput
                style={styles.addressInput}
                value={deliveryAddress}
                onChangeText={setDeliveryAddress}
                placeholder="Secteur 15, quartier Gounghin, près de..."
                placeholderTextColor={C.textSecondary}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Paiement</Text>
              {PAYMENT_METHODS.map((method) => (
                <Pressable
                  key={method.id}
                  onPress={() => { setSelectedPayment(method.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={[styles.paymentOption, selectedPayment === method.id && { borderColor: method.color }]}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: method.color + "15", alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={method.icon} size={20} color={method.color} />
                  </View>
                  <Text style={[styles.paymentLabel, selectedPayment === method.id && { color: C.textPrimary }]}>
                    {method.label}
                  </Text>
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selectedPayment === method.id ? method.color : C.border, alignItems: "center", justifyContent: "center" }}>
                    {selectedPayment === method.id && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: method.color }} />}
                  </View>
                </Pressable>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Récapitulatif</Text>
              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Sous-total</Text>
                  <Text style={styles.summaryValue}>{formatFCFA(subtotal)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Livraison</Text>
                  <Text style={styles.summaryValue}>{formatFCFA(deliveryFee)}</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryTotalLabel}>Total</Text>
                  <Text style={styles.summaryTotalValue}>{formatFCFA(total)}</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}

        {items.length > 0 && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            <Pressable onPress={handleOrder} disabled={!canOrder || isOrdering} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}>
              <LinearGradient
                colors={canOrder ? [C.accentGold, C.accentTerracotta] : [C.border, C.bgElevated]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.orderBtn}
              >
                {isOrdering ? (
                  <Text style={styles.orderBtnText}>Confirmation...</Text>
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={22} color="white" />
                    <Text style={styles.orderBtnText}>
                      {canOrder ? `Commander · ${formatFCFA(total)}` : "Entrez une adresse de livraison"}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
