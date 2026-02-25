import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useUser } from "@/src/context/UserContext";
import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";

type Step = "phone" | "otp" | "name";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useUser();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const handlePhoneSubmit = () => {
    if (phone.length < 8) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep("otp");
  };

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    if (newOtp.every((d) => d !== "")) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => setStep("name"), 300);
    }
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleLogin = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 1000));
    await login(`+226 ${phone}`, name.trim());
    router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <LinearGradient
          colors={["#1A2E1F", "#0F1A14"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        <View style={styles.header}>
          {step !== "phone" && (
            <Pressable
              onPress={() => setStep(step === "name" ? "otp" : "phone")}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.wara.textPrimary} />
            </Pressable>
          )}
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>DEAL-IT</Text>
          </View>
        </View>

        <View style={[styles.content, { paddingBottom: insets.bottom + 32 }]}>
          {step === "phone" && (
            <View style={styles.stepContent}>
              <Text style={styles.title}>Bonjour !</Text>
              <Text style={styles.subtitle}>
                Entrez votre numéro de téléphone pour continuer
              </Text>

              <View style={styles.phoneInputContainer}>
                <View style={styles.flagBadge}>
                  <Text style={styles.flagText}>BF</Text>
                  <Text style={styles.countryCode}>+226</Text>
                </View>
                <TextInput
                  style={styles.phoneInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="70 00 00 00"
                  placeholderTextColor={Colors.wara.textSecondary}
                  keyboardType="phone-pad"
                  maxLength={11}
                  autoFocus
                />
              </View>

              <Pressable
                onPress={handlePhoneSubmit}
                disabled={phone.length < 8}
                style={({ pressed }) => [
                  styles.ctaButton,
                  {
                    backgroundColor: phone.length >= 8 ? Colors.wara.accentGold : Colors.wara.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.ctaText, { color: phone.length >= 8 ? Colors.wara.bgPrimary : Colors.wara.textSecondary }]}>
                  Continuer
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={phone.length >= 8 ? Colors.wara.bgPrimary : Colors.wara.textSecondary}
                />
              </Pressable>

              <Text style={styles.legalText}>
                En continuant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialité
              </Text>
            </View>
          )}

          {step === "otp" && (
            <View style={styles.stepContent}>
              <Text style={styles.title}>Code OTP</Text>
              <Text style={styles.subtitle}>
                Un code a été envoyé au{"\n"}+226 {phone}
              </Text>

              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => { otpRefs.current[index] = ref; }}
                    style={[
                      styles.otpInput,
                      { borderColor: digit ? Colors.wara.accentGold : Colors.wara.border },
                    ]}
                    value={digit}
                    onChangeText={(value) => handleOtpChange(value.slice(-1), index)}
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    autoFocus={index === 0}
                    selectTextOnFocus
                  />
                ))}
              </View>

              <Pressable style={styles.resendButton}>
                <Text style={styles.resendText}>Renvoyer le code</Text>
              </Pressable>
            </View>
          )}

          {step === "name" && (
            <View style={styles.stepContent}>
              <Text style={styles.title}>Comment vous{"\n"}appeler ?</Text>
              <Text style={styles.subtitle}>
                Entrez votre prénom pour personnaliser votre expérience
              </Text>

              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                placeholder="Votre prénom"
                placeholderTextColor={Colors.wara.textSecondary}
                autoFocus
                autoCapitalize="words"
              />

              <Pressable
                onPress={handleLogin}
                disabled={!name.trim() || isLoading}
                style={({ pressed }) => [
                  styles.ctaButton,
                  {
                    backgroundColor: name.trim() ? Colors.wara.accentGold : Colors.wara.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color={Colors.wara.bgPrimary} />
                ) : (
                  <>
                    <Text style={[styles.ctaText, { color: name.trim() ? Colors.wara.bgPrimary : Colors.wara.textSecondary }]}>
                      Commencer
                    </Text>
                    <Ionicons name="checkmark" size={20} color={name.trim() ? Colors.wara.bgPrimary : Colors.wara.textSecondary} />
                  </>
                )}
              </Pressable>
            </View>
          )}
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.wara.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  logoBadge: {
    backgroundColor: Colors.wara.accentGold,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  logoText: {
    fontFamily: "Syne_800ExtraBold",
    fontSize: 22,
    color: Colors.wara.bgPrimary,
    letterSpacing: 3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "center",
  },
  stepContent: {
    gap: 20,
  },
  title: {
    fontFamily: "Syne_700Bold",
    fontSize: 36,
    color: Colors.wara.textPrimary,
    lineHeight: 44,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
    color: Colors.wara.textSecondary,
    lineHeight: 24,
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    overflow: "hidden",
    marginTop: 8,
  },
  flagBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRightWidth: 1,
    borderRightColor: Colors.wara.border,
    gap: 6,
  },
  flagText: {
    fontFamily: "DMSans_700Bold",
    fontSize: 14,
    color: Colors.wara.textPrimary,
  },
  countryCode: {
    fontFamily: "SpaceMono_400Regular",
    fontSize: 14,
    color: Colors.wara.accentGold,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontFamily: "SpaceMono_400Regular",
    fontSize: 18,
    color: Colors.wara.textPrimary,
    letterSpacing: 2,
  },
  otpContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  otpInput: {
    flex: 1,
    height: 60,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: Colors.wara.bgCard,
    textAlign: "center",
    fontFamily: "SpaceMono_400Regular",
    fontSize: 24,
    color: Colors.wara.textPrimary,
  },
  resendButton: {
    alignItems: "center",
    padding: 8,
  },
  resendText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: Colors.wara.accentGold,
  },
  nameInput: {
    backgroundColor: Colors.wara.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.wara.border,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontFamily: "DMSans_400Regular",
    fontSize: 20,
    color: Colors.wara.textPrimary,
    marginTop: 8,
  },
  ctaButton: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  ctaText: {
    fontFamily: "Syne_700Bold",
    fontSize: 18,
  },
  legalText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: Colors.wara.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
});
