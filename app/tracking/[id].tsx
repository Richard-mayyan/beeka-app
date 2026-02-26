import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Linking,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useOrders } from "@/src/context/OrderContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import { LIVREURS, formatFCFA } from "@/src/data/mock";
import { Ionicons } from "@expo/vector-icons";

const ORDER_STEPS = [
  { key: "confirmed", label: "Commande confirmée", icon: "checkmark-circle-outline" as const },
  { key: "preparing", label: "En préparation", icon: "restaurant-outline" as const },
  { key: "delivering", label: "En livraison", icon: "bicycle-outline" as const },
  { key: "delivered", label: "Livré", icon: "home-outline" as const },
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
    headerTitle: { fontFamily: "Syne_700Bold", fontSize: 22, color: C.textPrimary },
    headerSubtitle: { fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary },
    mapSection: { height: 200, position: "relative", backgroundColor: C.bgCard },
    mapFallback: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
    mapFallbackText: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary },
    etaBanner: {
      position: "absolute", bottom: 16, left: 16, right: 16,
      backgroundColor: C.bgElevated, borderRadius: 14,
      borderWidth: 1, borderColor: C.border,
      flexDirection: "row", alignItems: "center", padding: 12, gap: 10,
    },
    etaTime: { fontFamily: "SpaceMono_400Regular", fontSize: 20, color: C.accentGold },
    etaLabel: { fontFamily: "DMSans_400Regular", fontSize: 13, color: C.textSecondary },
    statusSection: { padding: 20, gap: 0 },
    statusSectionTitle: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textPrimary, marginBottom: 16 },
    stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, minHeight: 56 },
    stepIconWrap: { alignItems: "center", gap: 0 },
    stepConnector: { width: 2, flex: 1, minHeight: 20 },
    stepLabel: { fontFamily: "DMSans_500Medium", fontSize: 15, paddingTop: 8, flex: 1 },
    livreurCard: {
      marginHorizontal: 20, marginBottom: 20,
      backgroundColor: C.bgCard, borderRadius: 20, padding: 16,
      borderWidth: 1, borderColor: C.border, gap: 12,
    },
    livreurSectionTitle: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textPrimary },
    livreurAvatar: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: C.bgElevated, alignItems: "center", justifyContent: "center",
      borderWidth: 1, borderColor: C.border,
    },
    livreurName: { fontFamily: "Syne_600SemiBold", fontSize: 16, color: C.textPrimary },
    ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    ratingText: { fontFamily: "SpaceMono_400Regular", fontSize: 12, color: C.accentGold },
    actionBtns: { flexDirection: "row", gap: 10 },
    actionBtn: {
      flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
      paddingVertical: 14, borderRadius: 14,
      borderWidth: 1, borderColor: C.border,
    },
    actionBtnText: { fontFamily: "DMSans_700Bold", fontSize: 14, color: C.textPrimary },
    orderSummary: { marginHorizontal: 20, marginBottom: 20, gap: 12 },
    summaryTitle: { fontFamily: "Syne_700Bold", fontSize: 18, color: C.textPrimary },
    summaryCard: {
      backgroundColor: C.bgCard, borderRadius: 16, padding: 16,
      borderWidth: 1, borderColor: C.border, gap: 8,
    },
    summaryRow: { flexDirection: "row", justifyContent: "space-between" },
    summaryLabel: { fontFamily: "DMSans_400Regular", fontSize: 14, color: C.textSecondary },
    summaryValue: { fontFamily: "DMSans_500Medium", fontSize: 14, color: C.textPrimary },
    summaryTotal: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.textPrimary },
    summaryTotalValue: { fontFamily: "SpaceMono_400Regular", fontSize: 17, color: C.accentGold },
    divider: { height: 1, backgroundColor: C.border },
    homeBtn: {
      marginHorizontal: 20, height: 54, borderRadius: 16,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
      backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, marginBottom: 32,
    },
    homeBtnText: { fontFamily: "Syne_700Bold", fontSize: 16, color: C.textPrimary },
  });

function PulsingDot({ color, size = 12 }: { color: string; size?: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.4, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[style, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]} />
  );
}

const STATUS_ORDER = ["confirmed", "preparing", "delivering", "delivered"];

export default function TrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { C } = useTheme();
  const styles = useMemo(() => createStyles(C), [C]);
  const { orders, updateOrderStatus } = useOrders();

  const order = orders.find((o) => o.id === id);
  const livreur = LIVREURS[Math.floor(Math.random() * LIVREURS.length)];

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  useEffect(() => {
    if (!order || order.status === "delivered") return;
    const currentIdx = STATUS_ORDER.indexOf(order.status);
    if (currentIdx < STATUS_ORDER.length - 1) {
      const timer = setTimeout(() => {
        updateOrderStatus(id, STATUS_ORDER[currentIdx + 1] as any);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [order?.status]);

  if (!order) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center", gap: 12 }]}>
        <Ionicons name="receipt-outline" size={56} color={C.textSecondary} />
        <Text style={styles.headerTitle}>Commande introuvable</Text>
        <Pressable onPress={() => router.replace("/(tabs)/orders")}>
          <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 15, color: C.accentGold }}>Voir mes commandes</Text>
        </Pressable>
      </View>
    );
  }

  const currentStatusIdx = STATUS_ORDER.indexOf(order.status);
  const isDelivered = order.status === "delivered";

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{order.restaurantName}</Text>
          <Text style={styles.headerSubtitle}>Commande #{order.id.slice(-6).toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding + 40 }}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.mapSection}>
          <View style={styles.mapFallback}>
            <Ionicons name="location" size={48} color={C.accentGold} />
            <Text style={styles.mapFallbackText}>Carte de livraison</Text>
          </View>
          {!isDelivered && (
            <Animated.View entering={FadeInUp.springify()} style={styles.etaBanner}>
              <PulsingDot color={C.accentGold} size={10} />
              <View style={{ flex: 1 }}>
                <Text style={styles.etaLabel}>Temps estimé d'arrivée</Text>
                <Text style={styles.etaTime}>{livreur.eta}</Text>
              </View>
              <Ionicons name="bicycle" size={28} color={C.accentGold} />
            </Animated.View>
          )}
        </View>

        <View style={styles.statusSection}>
          <Text style={styles.statusSectionTitle}>Suivi de commande</Text>
          {ORDER_STEPS.map((step, i) => {
            const isDone = i <= currentStatusIdx;
            const isCurrent = i === currentStatusIdx;
            const color = isDone ? C.accentGold : C.border;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepIconWrap}>
                  {isCurrent && !isDelivered ? (
                    <PulsingDot color={C.accentGold} size={24} />
                  ) : (
                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: isDone ? C.accentGold + "20" : C.bgCard, borderWidth: 1.5, borderColor: color, alignItems: "center", justifyContent: "center" }}>
                      <Ionicons name={isDone ? "checkmark" : step.icon} size={13} color={color} />
                    </View>
                  )}
                  {i < ORDER_STEPS.length - 1 && (
                    <View style={[styles.stepConnector, { backgroundColor: i < currentStatusIdx ? C.accentGold : C.border }]} />
                  )}
                </View>
                <Text style={[styles.stepLabel, { color: isDone ? C.textPrimary : C.textSecondary }]}>
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {!isDelivered && (
          <Animated.View entering={FadeInDown.springify()} style={styles.livreurCard}>
            <Text style={styles.livreurSectionTitle}>Votre livreur</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={styles.livreurAvatar}>
                <Ionicons name="person" size={28} color={C.textSecondary} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.livreurName}>{livreur.name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={13} color={C.accentGold} />
                  <Text style={styles.ratingText}>{livreur.rating}</Text>
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: C.textSecondary }}>
                    {" "}· {livreur.vehicle}
                  </Text>
                </View>
              </View>
              <View style={{ backgroundColor: C.bgElevated, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 10, color: C.textSecondary }}>Plaque</Text>
                <Text style={{ fontFamily: "SpaceMono_400Regular", fontSize: 14, color: C.accentGold }}>{livreur.plate}</Text>
              </View>
            </View>
            <View style={styles.actionBtns}>
              <Pressable onPress={() => Linking.openURL(`tel:${livreur.phone}`)} style={[styles.actionBtn, { backgroundColor: C.success + "15", borderColor: C.success + "40" }]}>
                <Ionicons name="call-outline" size={18} color={C.success} />
                <Text style={[styles.actionBtnText, { color: C.success }]}>Appeler</Text>
              </Pressable>
              <Pressable style={[styles.actionBtn, { backgroundColor: C.accentGold + "15", borderColor: C.accentGold + "40" }]}>
                <Ionicons name="chatbubble-outline" size={18} color={C.accentGold} />
                <Text style={[styles.actionBtnText, { color: C.accentGold }]}>Message</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        <View style={styles.orderSummary}>
          <Text style={styles.summaryTitle}>Récapitulatif</Text>
          <View style={styles.summaryCard}>
            {order.items.map((item, idx) => (
              <View key={`${item.name}-${idx}`} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{item.quantity}× {item.name}</Text>
                <Text style={styles.summaryValue}>{formatFCFA(item.price * item.quantity)}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotal}>Total payé</Text>
              <Text style={styles.summaryTotalValue}>{formatFCFA(order.total)}</Text>
            </View>
          </View>
        </View>

        {isDelivered && (
          <Animated.View entering={FadeInDown.springify()}>
            <Pressable onPress={() => router.replace("/(tabs)")} style={styles.homeBtn}>
              <Ionicons name="home-outline" size={20} color={C.textPrimary} />
              <Text style={styles.homeBtnText}>Retour à l'accueil</Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}
