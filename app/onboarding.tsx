import React, { useState, useRef, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import { useTheme } from "@/src/context/ThemeContext";
import { WARAColors } from "@/constants/colors";
import APP from "@/constants/app";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const SLIDES = [
  {
    id: "1",
    title: "Livraisons rapides\net fiables",
    subtitle:
      "Commandez vos plats préférés auprès des meilleurs restaurants de Ouagadougou.",
    icon: "restaurant-outline" as const,
    accentKey: "accentGold" as keyof WARAColors,
  },
  {
    id: "2",
    title: "Envoyez tout,\npartout en ville",
    subtitle:
      "Confiez vos colis à nos livreurs de confiance. Rapide, sûr, fiable.",
    icon: "cube-outline" as const,
    accentKey: "accentTerracotta" as keyof WARAColors,
  },
  {
    id: "3",
    title: "Suivez en\ntemps réel",
    subtitle:
      "Tracez chaque commande en direct. Votre livreur sous les yeux, à chaque instant.",
    icon: "location-outline" as const,
    accentKey: "success" as keyof WARAColors,
  },
];

function SlideItem({
  item,
  index,
  scrollX,
  C,
}: {
  item: (typeof SLIDES)[0];
  index: number;
  scrollX: Animated.SharedValue<number>;
  C: WARAColors;
}) {
  const accentColor = C[item.accentKey] as string;

  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP,
    );
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [40, 0, 40],
      Extrapolation.CLAMP,
    );
    return { opacity, transform: [{ translateY }] };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.7, 1, 0.7],
      Extrapolation.CLAMP,
    );
    return { transform: [{ scale }] };
  });

  return (
    <View
      style={{
        width,
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 32,
      }}
    >
      <Animated.View
        style={[
          { alignItems: "center", justifyContent: "center", marginBottom: 48 },
          iconAnimatedStyle,
        ]}
      >
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: 40,
            borderWidth: 1,
            borderColor: accentColor + "40",
            backgroundColor: accentColor + "15",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name={item.icon} size={80} color={accentColor} />
        </View>
      </Animated.View>
      <Animated.View style={[{ alignItems: "center", gap: 16 }, animatedStyle]}>
        <Text
          style={{
            fontFamily: "Syne_700Bold",
            fontSize: 36,
            color: C.textPrimary,
            textAlign: "center",
            lineHeight: 44,
          }}
        >
          {item.title}
        </Text>
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 16,
            color: C.textSecondary,
            textAlign: "center",
            lineHeight: 24,
            paddingHorizontal: 8,
          }}
        >
          {item.subtitle}
        </Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useUser();
  const { C, isDark } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await completeOnboarding();
    router.replace("/auth");
  };

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: C.bgPrimary }}>
      <LinearGradient
        colors={isDark ? ["#1A3A2A", C.bgPrimary] : [C.bgCard, C.bgPrimary]}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={{
          alignItems: "center",
          paddingTop: insets.top + 24,
          paddingBottom: 16,
          gap: 6,
        }}
      >
        <View
          style={{
            backgroundColor: C.accentGold,
            paddingHorizontal: 20,
            paddingVertical: 8,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Syne_800ExtraBold",
              fontSize: 32,
              color: C.bgPrimary,
              letterSpacing: 4,
            }}
          >
            {APP.name}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 13,
            color: C.textSecondary,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {APP.tagline}
        </Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onScroll={(e) => {
          scrollX.value = e.nativeEvent.contentOffset.x;
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => (
          <SlideItem item={item} index={index} scrollX={scrollX} C={C} />
        )}
      />

      <View
        style={{
          paddingHorizontal: 32,
          paddingBottom: insets.bottom + 24,
          gap: 20,
          alignItems: "center",
        }}
      >
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === currentIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === currentIndex ? C.accentGold : C.border,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => ({
            width: "100%",
            height: 56,
            borderRadius: 16,
            backgroundColor: C.accentGold,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          {isLast ? (
            <Text
              style={{
                fontFamily: "Syne_700Bold",
                fontSize: 18,
                color: C.bgPrimary,
              }}
            >
              Commencer
            </Text>
          ) : (
            <Ionicons name="arrow-forward" size={24} color={C.bgPrimary} />
          )}
        </Pressable>

        {!isLast && (
          <Pressable onPress={handleGetStarted} style={{ padding: 8 }}>
            <Text
              style={{
                fontFamily: "DMSans_400Regular",
                fontSize: 15,
                color: C.textSecondary,
              }}
            >
              Ignorer
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
