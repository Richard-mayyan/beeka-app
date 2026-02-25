import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useOrders } from "@/src/context/OrderContext";
import { formatFCFA, Order } from "@/src/data/mock";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  confirmed: { label: "Confirmée", color: Colors.wara.accentGold },
  preparing: { label: "En préparation", color: Colors.wara.accentTerracotta },
  delivering: { label: "En livraison", color: "#6B9EFF" },
  delivered: { label: "Livré", color: Colors.wara.success },
  pending: { label: "En attente", color: Colors.wara.textSecondary },
};

function OrderCard({ order, index }: { order: Order; index: number }) {
  const isActive = order.status !== "delivered";
  const status = STATUS_LABELS[order.status] ?? { label: order.status, color: Colors.wara.textSecondary };

  return (
    <Animated.View entering={FadeInDown.delay(index * 70).springify()}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: "/tracking/[id]", params: { id: order.id } });
        }}
        style={({ pressed }) => [styles.orderCard, pressed && { opacity: 0.85 }]}
      >
        {isActive && <View style={[styles.activePulse, { backgroundColor: status.color + "30" }]} />}
        <View style={styles.orderCardTop}>
          <View>
            <Text style={styles.restaurantName}>{order.restaurantName}</Text>
            <Text style={styles.orderDate}>{order.date}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.color + "20" }]}>
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.orderItems}>
          <Text style={styles.itemsText} numberOfLines={2}>
            {order.items.map((i) => `${i.quantity}x ${i.name}`).join(" · ")}
          </Text>
          <Text style={styles.totalText}>{formatFCFA(order.total)}</Text>
        </View>

        {isActive ? (
          <View style={styles.trackButton}>
            <Ionicons name="location-outline" size={16} color={Colors.wara.accentGold} />
            <Text style={styles.trackButtonText}>Suivre ma commande</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.wara.accentGold} />
          </View>
        ) : (
          <View style={styles.reorderButton}>
            <Ionicons name="refresh-outline" size={16} color={Colors.wara.textSecondary} />
            <Text style={styles.reorderText}>Recommander</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { orders } = useOrders();
  const [activeTab, setActiveTab] = useState<"active" | "past">("active");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 + 84 : 0;

  const activeOrders = orders.filter((o) => o.status !== "delivered");
  const pastOrders = orders.filter((o) => o.status === "delivered");

  const displayedOrders = activeTab === "active" ? activeOrders : pastOrders;

  return (
    <View style={[styles.container]}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Text style={styles.headerTitle}>Mes commandes</Text>
        <View style={styles.tabs}>
          <Pressable
            onPress={() => {
              setActiveTab("active");
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[styles.tab, activeTab === "active" && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === "active" && styles.tabTextActive]}>
              En cours
            </Text>
            {activeOrders.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{activeOrders.length}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveTab("past");
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[styles.tab, activeTab === "past" && styles.tabActive]}
          >
            <Text style={[styles.tabText, activeTab === "past" && styles.tabTextActive]}>
              Passées
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPadding + 100 }]}
        contentInsetAdjustmentBehavior="automatic"
      >
        {displayedOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={56} color={Colors.wara.textSecondary} />
            <Text style={styles.emptyTitle}>
              {activeTab === "active" ? "Aucune commande en cours" : "Aucune commande passée"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === "active"
                ? "Passez votre première commande !"
                : "Vos commandes passées apparaîtront ici"}
            </Text>
            {activeTab === "active" && (
              <Pressable onPress={() => router.push("/(tabs)")} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Parcourir les restaurants</Text>
              </Pressable>
            )}
          </View>
        ) : (
          displayedOrders.map((order, index) => (
            <OrderCard key={order.id} order={order} index={index} />
          ))
        )}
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
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: Colors.wara.bgPrimary,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.wara.border,
  },
  headerTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 28,
    color: Colors.wara.textPrimary,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  tabActive: {
    backgroundColor: Colors.wara.bgElevated,
  },
  tabText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  tabTextActive: {
    color: Colors.wara.textPrimary,
  },
  tabBadge: {
    backgroundColor: Colors.wara.accentGold,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  tabBadgeText: {
    fontFamily: "Syne_700Bold",
    fontSize: 11,
    color: Colors.wara.bgPrimary,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  orderCard: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    gap: 12,
    overflow: "hidden",
    position: "relative",
  },
  activePulse: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  orderCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  restaurantName: {
    fontFamily: "Syne_600SemiBold",
    fontSize: 17,
    color: Colors.wara.textPrimary,
  },
  orderDate: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.wara.border,
  },
  orderItems: {
    gap: 4,
  },
  itemsText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: Colors.wara.textSecondary,
    lineHeight: 20,
  },
  totalText: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 16,
    color: Colors.wara.textPrimary,
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.wara.accentGold + "15",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  trackButtonText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 14,
    color: Colors.wara.accentGold,
    flex: 1,
  },
  reorderButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  reorderText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: Colors.wara.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 80,
    gap: 16,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 20,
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
