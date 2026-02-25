import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Linking,
  Image,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  FadeInDown,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useOrders } from "@/src/context/OrderContext";
import { formatFCFA } from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const STATUS_STEPS = [
  { key: "confirmed", label: "Commande confirmée", icon: "checkmark-circle" as const },
  { key: "preparing", label: "En préparation", icon: "restaurant" as const },
  { key: "delivering", label: "Livreur en route", icon: "bicycle" as const },
  { key: "delivered", label: "Livré", icon: "home" as const },
];

const STATUS_ORDER = ["confirmed", "preparing", "delivering", "delivered"];

function StatusStep({ step, currentStatus, index }: { step: typeof STATUS_STEPS[0]; currentStatus: string; index: number }) {
  const currentIdx = STATUS_ORDER.indexOf(currentStatus);
  const stepIdx = STATUS_ORDER.indexOf(step.key);
  const isCompleted = stepIdx < currentIdx;
  const isActive = stepIdx === currentIdx;
  const isPending = stepIdx > currentIdx;

  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      pulseScale.value = withRepeat(withTiming(1.15, { duration: 800 }), -1, true);
    }
  }, [isActive]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()} style={styles.statusStep}>
      <View style={styles.statusLeft}>
        <Animated.View
          style={[
            styles.statusIcon,
            isCompleted && styles.statusIconCompleted,
            isActive && styles.statusIconActive,
            isPending && styles.statusIconPending,
            isActive && pulseStyle,
          ]}
        >
          <Ionicons
            name={step.icon}
            size={18}
            color={isCompleted ? Colors.wara.bgPrimary : isActive ? Colors.wara.bgPrimary : Colors.wara.textSecondary}
          />
        </Animated.View>
        {index < STATUS_STEPS.length - 1 && (
          <View style={[styles.statusLine, isCompleted && styles.statusLineCompleted]} />
        )}
      </View>
      <View style={styles.statusContent}>
        <Text style={[styles.statusLabel, isActive && styles.statusLabelActive, isPending && styles.statusLabelPending]}>
          {step.label}
        </Text>
        {isActive && (
          <View style={styles.activeIndicator}>
            <View style={styles.activeIndicatorDot} />
            <Text style={styles.activeIndicatorText}>En cours</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

export default function TrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getOrderById } = useOrders();
  const order = getOrderById(id);
  const [countdown, setCountdown] = useState(18);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => Math.max(0, c - 1));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  if (!order) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={56} color={Colors.wara.textSecondary} />
          <Text style={styles.emptyText}>Commande introuvable</Text>
          <Pressable onPress={() => router.back()} style={styles.backCta}>
            <Text style={styles.backCtaText}>Retour</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const statusIdx = STATUS_ORDER.indexOf(order.status);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push("/(tabs)")}
          style={styles.headerBackBtn}
        >
          <Ionicons name="close" size={22} color={Colors.wara.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Suivi de commande</Text>
        <Text style={styles.orderId}>#{order.id.slice(-6).toUpperCase()}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <View style={styles.mapPlaceholder}>
          <LinearGradient
            colors={["#0F2A1A", "#1A3A2A"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.mapContent}>
            <View style={styles.mapPin}>
              <Ionicons name="location" size={28} color={Colors.wara.accentGold} />
            </View>
            <Text style={styles.mapLabel}>Carte de suivi en direct</Text>
            <View style={styles.mapRiderDot}>
              <Ionicons name="bicycle" size={20} color={Colors.wara.textPrimary} />
            </View>
          </View>
          {order.status !== "delivered" && (
            <Animated.View
              entering={FadeInDown.springify()}
              style={styles.etaBadge}
            >
              <Text style={styles.etaLabel}>Livraison estimée</Text>
              <Text style={styles.etaTime}>{countdown} min</Text>
            </Animated.View>
          )}
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Statut de la commande</Text>
          <View style={styles.statusList}>
            {STATUS_STEPS.map((step, index) => (
              <StatusStep
                key={step.key}
                step={step}
                currentStatus={order.status}
                index={index}
              />
            ))}
          </View>
        </View>

        {order.livreur && (
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.livreurCard}>
            <View style={styles.livreurHeader}>
              <Text style={styles.sectionTitle}>Votre livreur</Text>
              <View style={styles.livreurRating}>
                <Ionicons name="star" size={14} color={Colors.wara.accentGold} />
                <Text style={styles.livreurRatingText}>{order.livreur.rating}</Text>
              </View>
            </View>
            <View style={styles.livreurInfo}>
              <View style={styles.livreurAvatar}>
                <Ionicons name="person" size={30} color={Colors.wara.textSecondary} />
              </View>
              <View style={styles.livreurDetails}>
                <Text style={styles.livreurName}>{order.livreur.name}</Text>
                <View style={styles.livreurMeta}>
                  <Ionicons name="bicycle-outline" size={14} color={Colors.wara.textSecondary} />
                  <Text style={styles.livreurVehicle}>{order.livreur.vehicle}</Text>
                  <Text style={styles.livreurEta}>· Arrivée dans {order.livreur.eta}</Text>
                </View>
              </View>
              <View style={styles.livreurActions}>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    Linking.openURL(`tel:${order.livreur?.phone}`);
                  }}
                  style={[styles.actionBtn, { backgroundColor: Colors.wara.success + "20" }]}
                >
                  <Ionicons name="call" size={20} color={Colors.wara.success} />
                </Pressable>
                <Pressable
                  onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                  style={[styles.actionBtn, { backgroundColor: Colors.wara.accentGold + "20" }]}
                >
                  <Ionicons name="chatbubble" size={20} color={Colors.wara.accentGold} />
                </Pressable>
              </View>
            </View>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.orderSummaryCard}>
          <Text style={styles.sectionTitle}>Votre commande</Text>
          <Text style={styles.orderRestaurant}>{order.restaurantName}</Text>
          {order.items.map((item, i) => (
            <View key={i} style={styles.orderItem}>
              <Text style={styles.orderItemQty}>{item.quantity}x</Text>
              <Text style={styles.orderItemName}>{item.name}</Text>
              <Text style={styles.orderItemPrice}>{formatFCFA(item.price * item.quantity)}</Text>
            </View>
          ))}
          <View style={styles.orderTotalRow}>
            <Text style={styles.orderTotalLabel}>Total</Text>
            <Text style={styles.orderTotalValue}>{formatFCFA(order.total)}</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
    gap: 12,
  },
  headerBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 20,
    color: Colors.wara.textPrimary,
    flex: 1,
  },
  orderId: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
  },
  mapPlaceholder: {
    height: 220,
    position: "relative",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  mapContent: {
    alignItems: "center",
    gap: 8,
  },
  mapPin: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.wara.accentGold + "20",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.wara.accentGold + "40",
  },
  mapLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  mapRiderDot: {
    position: "absolute",
    right: -80,
    top: -20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.wara.accentTerracotta,
    alignItems: "center",
    justifyContent: "center",
  },
  etaBadge: {
    position: "absolute",
    bottom: 16,
    right: 20,
    backgroundColor: Colors.wara.bgElevated,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    alignItems: "center",
  },
  etaLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: Colors.wara.textSecondary,
  },
  etaTime: {
    fontFamily: "Syne_700Bold",
    fontSize: 22,
    color: Colors.wara.accentGold,
  },
  statusCard: {
    margin: 16,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    gap: 20,
  },
  sectionTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.textPrimary,
  },
  statusList: {
    gap: 0,
  },
  statusStep: {
    flexDirection: "row",
    gap: 14,
    minHeight: 56,
  },
  statusLeft: {
    alignItems: "center",
    width: 40,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.wara.bgElevated,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  statusIconCompleted: {
    backgroundColor: Colors.wara.success,
    borderColor: Colors.wara.success,
  },
  statusIconActive: {
    backgroundColor: Colors.wara.accentGold,
    borderColor: Colors.wara.accentGold,
  },
  statusIconPending: {
    opacity: 0.5,
  },
  statusLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.wara.border,
    marginVertical: 4,
  },
  statusLineCompleted: {
    backgroundColor: Colors.wara.success,
  },
  statusContent: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 16,
    gap: 4,
  },
  statusLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.textPrimary,
  },
  statusLabelActive: {
    fontFamily: "DMSans_700Bold",
    color: Colors.wara.accentGold,
  },
  statusLabelPending: {
    color: Colors.wara.textSecondary,
  },
  activeIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.wara.accentGold,
  },
  activeIndicatorText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.accentGold,
  },
  livreurCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    gap: 16,
  },
  livreurHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  livreurRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.wara.accentGold + "15",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  livreurRatingText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.accentGold,
  },
  livreurInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  livreurAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.wara.bgElevated,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.wara.border,
  },
  livreurDetails: {
    flex: 1,
    gap: 4,
  },
  livreurName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  livreurMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  livreurVehicle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  livreurEta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  livreurActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  orderSummaryCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    gap: 12,
  },
  orderRestaurant: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.accentGold,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  orderItemQty: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.accentGold,
    width: 28,
  },
  orderItemName: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textPrimary,
    flex: 1,
  },
  orderItemPrice: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
  },
  orderTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.wara.border,
    paddingTop: 12,
    marginTop: 4,
  },
  orderTotalLabel: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  orderTotalValue: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 16,
    color: Colors.wara.accentGold,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    color: Colors.wara.textSecondary,
  },
  backCta: {
    backgroundColor: Colors.wara.accentGold,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backCtaText: {
    fontFamily: "Syne_700Bold",
    fontSize: 16,
    color: Colors.wara.bgPrimary,
  },
});
