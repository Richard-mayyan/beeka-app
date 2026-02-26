import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";
import { MOCK_ORDERS, Order } from "@/src/data/mock";

interface OrderContextValue {
  orders: Order[];
  activeOrder: Order | null;
  placeOrder: (order: Omit<Order, "id" | "date">) => Order;
  addOrder: (order: Omit<Order, "id" | "date">) => string;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  getOrderById: (id: string) => Order | undefined;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);

  const activeOrder = useMemo(
    () => orders.find((o) => o.status === "preparing" || o.status === "delivering" || o.status === "confirmed") ?? null,
    [orders]
  );

  const placeOrder = (orderData: Omit<Order, "id" | "date">): Order => {
    const newOrder: Order = {
      ...orderData,
      id: `o${Date.now()}`,
      date: "Aujourd'hui, " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const addOrder = (orderData: Omit<Order, "id" | "date">): string => {
    const order = placeOrder(orderData);
    return order.id;
  };

  const updateOrderStatus = (id: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
  };

  const getOrderById = (id: string) => orders.find((o) => o.id === id);

  const value = useMemo(
    () => ({ orders, activeOrder, placeOrder, addOrder, updateOrderStatus, getOrderById }),
    [orders, activeOrder]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error("useOrders must be used within OrderProvider");
  return context;
}
