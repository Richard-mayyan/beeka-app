import React, { createContext, useContext, useState, useMemo, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface UserContextValue {
  isLoggedIn: boolean;
  hasSeenOnboarding: boolean;
  userName: string;
  userPhone: string;
  userNeighborhood: string;
  login: (phone: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  updateNeighborhood: (neighborhood: string) => void;
  isLoading: boolean;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [userName, setUserName] = useState("Amara");
  const [userPhone, setUserPhone] = useState("");
  const [userNeighborhood, setUserNeighborhood] = useState("Secteur 30, Ouagadougou");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [onboarding, loggedIn, name, phone, neighborhood] = await Promise.all([
          AsyncStorage.getItem("wara_onboarding"),
          AsyncStorage.getItem("wara_logged_in"),
          AsyncStorage.getItem("wara_user_name"),
          AsyncStorage.getItem("wara_user_phone"),
          AsyncStorage.getItem("wara_neighborhood"),
        ]);
        if (onboarding === "true") setHasSeenOnboarding(true);
        if (loggedIn === "true") setIsLoggedIn(true);
        if (name) setUserName(name);
        if (phone) setUserPhone(phone);
        if (neighborhood) setUserNeighborhood(neighborhood);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (phone: string, name: string) => {
    setUserPhone(phone);
    setUserName(name);
    setIsLoggedIn(true);
    await Promise.all([
      AsyncStorage.setItem("wara_logged_in", "true"),
      AsyncStorage.setItem("wara_user_phone", phone),
      AsyncStorage.setItem("wara_user_name", name),
    ]);
  };

  const logout = async () => {
    setIsLoggedIn(false);
    setUserPhone("");
    await Promise.all([
      AsyncStorage.removeItem("wara_logged_in"),
      AsyncStorage.removeItem("wara_user_phone"),
    ]);
  };

  const completeOnboarding = async () => {
    setHasSeenOnboarding(true);
    await AsyncStorage.setItem("wara_onboarding", "true");
  };

  const updateNeighborhood = (neighborhood: string) => {
    setUserNeighborhood(neighborhood);
    AsyncStorage.setItem("wara_neighborhood", neighborhood);
  };

  const value = useMemo(
    () => ({
      isLoggedIn,
      hasSeenOnboarding,
      userName,
      userPhone,
      userNeighborhood,
      login,
      logout,
      completeOnboarding,
      updateNeighborhood,
      isLoading,
    }),
    [isLoggedIn, hasSeenOnboarding, userName, userPhone, userNeighborhood, isLoading]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within UserProvider");
  return context;
}
