/**
 * Lightweight icon component using react-native-svg paths.
 * Zero dependency on expo-font / @expo/vector-icons to avoid
 * getLoadedFonts compatibility issues across Expo SDK versions.
 */
import React from "react";
import Svg, { Path, Circle, Line, Polyline, Rect } from "react-native-svg";

const icons = {
  home: (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke={c} strokeWidth={1.8} strokeLinejoin="round"/>
      <Path d="M9 21V12h6v9" stroke={c} strokeWidth={1.8} strokeLinejoin="round"/>
    </Svg>
  ),
  "home-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke={c} strokeWidth={1.8} strokeLinejoin="round"/>
      <Path d="M9 21V12h6v9" stroke={c} strokeWidth={1.8} strokeLinejoin="round"/>
    </Svg>
  ),
  list: (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Line x1="8" y1="6" x2="21" y2="6" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Line x1="8" y1="12" x2="21" y2="12" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Line x1="8" y1="18" x2="21" y2="18" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Circle cx="3" cy="6" r="1" fill={c}/>
      <Circle cx="3" cy="12" r="1" fill={c}/>
      <Circle cx="3" cy="18" r="1" fill={c}/>
    </Svg>
  ),
  "list-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Line x1="8" y1="6" x2="21" y2="6" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Line x1="8" y1="12" x2="21" y2="12" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Line x1="8" y1="18" x2="21" y2="18" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Circle cx="3" cy="6" r="1" fill={c}/>
      <Circle cx="3" cy="12" r="1" fill={c}/>
      <Circle cx="3" cy="18" r="1" fill={c}/>
    </Svg>
  ),
  add: (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="5" x2="12" y2="19" stroke={c} strokeWidth={2.2} strokeLinecap="round"/>
      <Line x1="5" y1="12" x2="19" y2="12" stroke={c} strokeWidth={2.2} strokeLinecap="round"/>
    </Svg>
  ),
  "settings-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={c} strokeWidth={1.8}/>
      <Path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={c} strokeWidth={1.8}/>
    </Svg>
  ),
  "arrow-back": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5" stroke={c} strokeWidth={2} strokeLinecap="round"/>
      <Path d="M12 19l-7-7 7-7" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  ),
  "search-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="7" stroke={c} strokeWidth={1.8}/>
      <Line x1="16.5" y1="16.5" x2="22" y2="22" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
    </Svg>
  ),
  "trending-down": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Polyline points="23 18 13.5 8.5 8.5 13.5 1 6" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
      <Polyline points="17 18 23 18 23 12" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  ),
  "wallet-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="5" width="20" height="15" rx="2" stroke={c} strokeWidth={1.8}/>
      <Path d="M16 12a1 1 0 100 2 1 1 0 000-2z" fill={c}/>
      <Path d="M2 10h20" stroke={c} strokeWidth={1.8}/>
    </Svg>
  ),
  "pencil-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={c} strokeWidth={1.8} strokeLinejoin="round"/>
    </Svg>
  ),
  "trash-outline": (c, s) => (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Path d="M10 11v6M14 11v6" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
      <Path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke={c} strokeWidth={1.8} strokeLinecap="round"/>
    </Svg>
  ),
};

export default function Icon({ name, size = 20, color = "#fff" }) {
  const render = icons[name];
  if (!render) return null;
  return render(color, size);
}
