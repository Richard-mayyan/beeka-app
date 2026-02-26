# BéeKa — West African Super-App

A production-grade React Native (Expo) mobile app for Burkina Faso, West Africa.

## Overview

BéeKa is a customer-facing super-app featuring:
- Food delivery from local restaurants
- Package courier service

## Design Identity

**Aesthetic**: "Warm African Futurism" — supports dark and light themes:

**Dark theme** (default):
- Background primary: #0F1A14 (deep forest night)
- Accent: #F5A623 (saffron gold)
- Text: #F5F0E8 (warm white)

**Light theme**:
- Background primary: #F7F3EE (warm cream)
- Accent: #C8831A (deeper saffron)
- Text: #1A2E1F (deep forest green)

**Fonts**: Syne (headings), DM Sans (body), Space Mono (prices/numbers)
**Language**: French throughout (UI), with Moore & Dioula locale options

## Architecture

- **Framework**: Expo SDK with file-based routing (Expo Router)
- **State**: React Context (UserContext, CartContext, OrderContext)
- **Data**: Mock data in `src/data/mock.ts` (no backend required)
- **Storage**: AsyncStorage for auth and preferences
- **Fonts**: @expo-google-fonts/syne, @expo-google-fonts/dm-sans, @expo-google-fonts/space-mono

## Screens

- `app/onboarding.tsx` — 3-slide animated intro
- `app/auth.tsx` — Phone + OTP + name flow
- `app/(tabs)/index.tsx` — Home: restaurants, popular dishes, promo
- `app/(tabs)/orders.tsx` — Order history with status
- `app/(tabs)/send.tsx` — Package delivery
- `app/(tabs)/profile.tsx` — User settings
- `app/restaurant/[id].tsx` — Restaurant detail + menu
- `app/cart.tsx` — Cart, payment, order placement
- `app/tracking/[id].tsx` — Order tracking with livreur info

## Theming

- `src/context/ThemeContext.tsx` — ThemeProvider + `useTheme()` hook
- `constants/colors.ts` exports `WARA_DARK` and `WARA_LIGHT` palettes + `WARAColors` type
- All screens use `createStyles(C: WARAColors)` factory + `useMemo(() => createStyles(C), [C])` pattern
- Theme toggle button in Profile tab → Apparence section
- Theme preference persisted to AsyncStorage key `"wara_theme"`

## App Config

`constants/app.ts` is the single source of truth for the app name and branding:
- `name` — display name shown throughout the UI
- `tagline` — short tagline shown on the onboarding screen
- `version`, `city`, `promoCode`, `memberLabel`

## Context

- `src/context/ThemeContext.tsx` — Dark/light theme, persisted to AsyncStorage
- `src/context/UserContext.tsx` — Auth, onboarding, neighborhood
- `src/context/CartContext.tsx` — Cart items, totals
- `src/context/OrderContext.tsx` — Order history, placement

## Development

- Backend: `npm run server:dev` (Express on port 5000) — not required for app
- Frontend: `npm run expo:dev` (Expo on port 8081)
