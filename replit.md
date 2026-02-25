# WARA — West African Super-App

A production-grade React Native (Expo) mobile app for Burkina Faso, West Africa.

## Overview

WARA (meaning "lion" in Dioula) is a customer-facing super-app featuring:
- Food delivery from local restaurants
- Package courier service

## Design Identity

**Aesthetic**: "Warm African Futurism" — dark mode only with:
- Background primary: #0F1A14 (deep forest night)
- Accent: #F5A623 (saffron gold)
- Accent secondary: #E8593A (warm terracotta)
- Text: #F5F0E8 (warm white)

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

## Context

- `src/context/UserContext.tsx` — Auth, onboarding, neighborhood
- `src/context/CartContext.tsx` — Cart items, totals
- `src/context/OrderContext.tsx` — Order history, placement

## Development

- Backend: `npm run server:dev` (Express on port 5000) — not required for app
- Frontend: `npm run expo:dev` (Expo on port 8081)
