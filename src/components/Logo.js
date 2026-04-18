import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect, Circle, Line, Path } from "react-native-svg";

export function AppLogo({ size = 40 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect width="48" height="48" rx="14" fill="#111827" />
      <Rect x="3" y="3" width="42" height="42" rx="12" fill="#c9a84c" fillOpacity="0.12" />
      <Circle cx="24" cy="22" r="10" fill="none" stroke="#c9a84c" strokeWidth="2" />
      <Line x1="24" y1="14" x2="24" y2="30" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" />
      <Line x1="20" y1="18" x2="28" y2="18" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="19" y1="26" x2="29" y2="26" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" />
      <Rect x="12" y="36" width="24" height="2.5" rx="1.2" fill="#c9a84c" fillOpacity="0.5" />
    </Svg>
  );
}

export function CategoryIcon({ category, size = 36 }) {
  const icons = {
    food: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#F27070" fillOpacity="0.15" />
        <Circle cx="16" cy="15" r="7" fill="none" stroke="#F27070" strokeWidth="1.8" />
        <Path d="M11 13 Q16 9 21 13" fill="none" stroke="#F27070" strokeWidth="1.5" strokeLinecap="round" />
        <Path d="M11 18 Q16 22 21 18" fill="none" stroke="#F27070" strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="16" y1="8" x2="16" y2="22" stroke="#F27070" strokeWidth="1.5" strokeLinecap="round" />
      </Svg>
    ),
    transport: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#FBBF24" fillOpacity="0.15" />
        <Rect x="5" y="11" width="22" height="12" rx="4" fill="none" stroke="#FBBF24" strokeWidth="1.8" />
        <Rect x="9" y="8" width="14" height="6" rx="2" fill="none" stroke="#FBBF24" strokeWidth="1.5" />
        <Circle cx="10" cy="24" r="2.2" fill="#FBBF24" />
        <Circle cx="22" cy="24" r="2.2" fill="#FBBF24" />
        <Line x1="5" y1="18" x2="27" y2="18" stroke="#FBBF24" strokeWidth="1.5" />
      </Svg>
    ),
    shopping: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#A78BFA" fillOpacity="0.15" />
        <Path d="M8 12h16l-2 11H10z" fill="none" stroke="#A78BFA" strokeWidth="1.8" strokeLinejoin="round" />
        <Path d="M12 12c0-2.2 1.8-4 4-4s4 1.8 4 4" fill="none" stroke="#A78BFA" strokeWidth="1.8" />
        <Circle cx="13" cy="18" r="1" fill="#A78BFA" />
        <Circle cx="19" cy="18" r="1" fill="#A78BFA" />
      </Svg>
    ),
    health: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#52D9A0" fillOpacity="0.15" />
        <Path d="M16 26C16 26 6 20 6 13.5a6 6 0 0 1 10-4.5 6 6 0 0 1 10 4.5C26 20 16 26 16 26z" fill="none" stroke="#52D9A0" strokeWidth="1.8" />
        <Line x1="16" y1="11" x2="16" y2="18" stroke="#52D9A0" strokeWidth="1.8" strokeLinecap="round" />
        <Line x1="12.5" y1="14.5" x2="19.5" y2="14.5" stroke="#52D9A0" strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    entertainment: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#5B8CFF" fillOpacity="0.15" />
        <Rect x="5" y="12" width="22" height="13" rx="3" fill="none" stroke="#5B8CFF" strokeWidth="1.8" />
        <Circle cx="12" cy="18.5" r="2" fill="none" stroke="#5B8CFF" strokeWidth="1.5" />
        <Circle cx="20" cy="18.5" r="2" fill="none" stroke="#5B8CFF" strokeWidth="1.5" />
        <Line x1="15" y1="17" x2="17" y2="17" stroke="#5B8CFF" strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="15" y1="20" x2="17" y2="20" stroke="#5B8CFF" strokeWidth="1.5" strokeLinecap="round" />
        <Path d="M11 12v-2a5 5 0 0 1 10 0v2" fill="none" stroke="#5B8CFF" strokeWidth="1.5" />
      </Svg>
    ),
    bills: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#FB923C" fillOpacity="0.15" />
        <Path d="M16 6 L26 13v13H6V13z" fill="none" stroke="#FB923C" strokeWidth="1.8" strokeLinejoin="round" />
        <Rect x="12" y="18" width="8" height="8" fill="none" stroke="#FB923C" strokeWidth="1.5" />
        <Line x1="16" y1="13" x2="16" y2="16" stroke="#FB923C" strokeWidth="1.5" strokeLinecap="round" />
      </Svg>
    ),
    education: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#60A5FA" fillOpacity="0.15" />
        <Path d="M6 14l10-6 10 6-10 6z" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeLinejoin="round" />
        <Path d="M11 17v5c0 2 2 3 5 3s5-1 5-3v-5" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
        <Line x1="26" y1="14" x2="26" y2="20" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
      </Svg>
    ),
    other: (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect width="32" height="32" rx="8" fill="#94A3B8" fillOpacity="0.15" />
        <Circle cx="16" cy="16" r="9" fill="none" stroke="#94A3B8" strokeWidth="1.8" />
        <Circle cx="16" cy="16" r="2" fill="#94A3B8" />
        <Circle cx="9" cy="16" r="1.5" fill="#94A3B8" />
        <Circle cx="23" cy="16" r="1.5" fill="#94A3B8" />
      </Svg>
    ),
  };
  return icons[category] || icons.other;
}

// Named exports only — use: import { AppLogo, CategoryIcon } from './Logo'
