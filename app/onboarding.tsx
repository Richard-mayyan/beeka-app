import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  FlatList,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import Colors from "@/constants/colors";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

const SLIDES = [
  {
    id: "1",
    title: "La force du\nlion, chez vous",
    subtitle: "Commandez vos plats préférés auprès des meilleurs restaurants de Ouagadougou.",
    icon: "restaurant-outline" as const,
    iconLib: "Ionicons",
    gradient: ["#E8F5EE", "#F0FAF5"] as const,
    accentColor: Colors.wara.accentGold,
  },
  {
    id: "2",
    title: "Envoyez tout,\npartout en ville",
    subtitle: "Confiez vos colis à nos livreurs de confiance. Rapide, sûr, fiable.",
    icon: "cube-outline" as const,
    iconLib: "Ionicons",
    gradient: ["#FFF0E8", "#FFF8F0"] as const,
    accentColor: Colors.wara.accentTerracotta,
  },
  {
    id: "3",
    title: "Suivez en\ntemps réel",
    subtitle: "Tracez chaque commande en direct. Votre livreur sous les yeux, à chaque instant.",
    icon: "location-outline" as const,
    iconLib: "Ionicons",
    gradient: ["#E8F5EE", "#F0FAF5"] as const,
    accentColor: Colors.wara.success,
  },
];

function SlideItem({ item, index, scrollX }: { item: typeof SLIDES[0]; index: number; scrollX: Animated.SharedValue<number> }) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [40, 0, 40], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const scale = interpolate(scrollX.value, inputRange, [0.7, 1, 0.7], Extrapolation.CLAMP);
    return { transform: [{ scale }] };
  });

  return (
    <View style={[styles.slide, { width }]}>
      <LinearGradient colors={item.gradient} style={StyleSheet.absoluteFill} />

      <Animated.View style={[styles.iconContainer, iconAnimatedStyle]}>
        <View style={[styles.iconBg, { borderColor: item.accentColor + "40", backgroundColor: item.accentColor + "15" }]}>
          <Ionicons name={item.icon as any} size={80} color={item.accentColor} />
        </View>
        <View style={[styles.iconGlow, { backgroundColor: item.accentColor + "20" }]} />
      </Animated.View>

      <Animated.View style={[styles.textContainer, animatedStyle]}>
        <Text style={styles.slideTitle}>{item.title}</Text>
        <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const logoScale = useSharedValue(1);
  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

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
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Animated.View style={[styles.logoRow, logoStyle]}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>DEAL-IT</Text>
          </View>
          <Text style={styles.logoTagline}>Livraison rapide, partout</Text>
        </Animated.View>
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
          <SlideItem item={item} index={index} scrollX={scrollX} />
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => {
            const isActive = i === currentIndex;
            return (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: isActive ? 24 : 8,
                    backgroundColor: isActive ? Colors.wara.accentGold : Colors.wara.border,
                  },
                ]}
              />
            );
          })}
        </View>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.nextButton,
            { backgroundColor: Colors.wara.accentGold, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          {isLast ? (
            <Text style={styles.nextButtonText}>Commencer</Text>
          ) : (
            <Ionicons name="arrow-forward" size={24} color={Colors.wara.bgPrimary} />
          )}
        </Pressable>

        {!isLast && (
          <Pressable onPress={handleGetStarted} style={styles.skipButton}>
            <Text style={styles.skipText}>Ignorer</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.wara.bgPrimary,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  logoRow: {
    alignItems: "center",
    gap: 6,
  },
  logoBadge: {
    backgroundColor: Colors.wara.accentGold,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 12,
  },
  logoText: {
    fontFamily: "Syne_800ExtraBold",
    fontSize: 32,
    color: Colors.wara.bgPrimary,
    letterSpacing: 4,
  },
  logoTagline: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: Colors.wara.textSecondary,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 48,
    position: "relative",
  },
  iconBg: {
    width: 160,
    height: 160,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconGlow: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    zIndex: -1,
  },
  textContainer: {
    alignItems: "center",
    gap: 16,
  },
  slideTitle: {
    fontFamily: "Syne_700Bold",
    fontSize: 36,
    color: Colors.wara.textPrimary,
    textAlign: "center",
    lineHeight: 44,
  },
  slideSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    color: Colors.wara.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  footer: {
    paddingHorizontal: 32,
    gap: 20,
    alignItems: "center",
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  dot: {
    height: 8,
    borderRadius: 4,
    transition: "width 0.3s",
  },
  nextButton: {
    width: "100%",
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  nextButtonText: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
    color: Colors.wara.bgPrimary,
  },
  skipButton: {
    padding: 8,
  },
  skipText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: Colors.wara.textSecondary,
  },
});
