import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TouchableHighlight,
  RefreshControl, StyleSheet, Dimensions, Animated, Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Defs, RadialGradient, Stop, Ellipse } from "react-native-svg";
import Icon from "../components/Icon";
import { AppLogo, CategoryIcon } from "../components/Logo";
import PieChart from "../components/PieChart";
import { useExpenses } from "../context/ExpenseContext";
import { getCategoryById, getTotalByCategory } from "../utils/storage";

// ─────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────
const C = {
  bg:       "#05070F",
  bgDeep:   "#030509",
  card:     "#0D1220",
  surface:  "#080C17",
  border:   "rgba(255,255,255,0.06)",
  borderHi: "rgba(201,168,76,0.25)",
  text:     "#EEF2FF",
  text2:    "#7B88A8",
  text3:    "#3D4860",
  gold:     "#C9A84C",
  gold2:    "#F0D080",
  gold3:    "#F5E090",
  goldGlow: "rgba(201,168,76,0.18z)",
  danger:   "#FF7070",
  dangerG:  "rgba(255,112,112,0.15)",
  success:  "#5EEDB0",
  successG: "rgba(94,237,176,0.15)",
  amber:    "#F5A623",
  blue:     "#7AADFF",
};

// ─────────────────────────────────────────────
// GLOW TEXT — text with textShadow highlight
// ─────────────────────────────────────────────
function GlowText({ children, color, style, intensity = 10 }) {
  return (
    <Text style={[style, {
      color,
      textShadowColor: color,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: intensity,
    }]}>
      {children}
    </Text>
  );
}

// ─────────────────────────────────────────────
// HIGHLIGHT BADGE — pill with glow tint bg
// ─────────────────────────────────────────────
function HighlightBadge({ children, color, style }) {
  return (
    <View style={[{
      backgroundColor: color + "18",
      borderWidth: 1,
      borderColor: color + "40",
      borderRadius: 6,
      paddingHorizontal: 7,
      paddingVertical: 2,
      alignSelf: "flex-start",
    }, style]}>
      <Text style={{
        color,
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 1,
        textShadowColor: color,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
      }}>
        {children}
      </Text>
    </View>
  );
}

const { width } = Dimensions.get("window");
const CARD_W = width - 32;

// ─────────────────────────────────────────────
// SHIMMER HOOK
// ─────────────────────────────────────────────
function useShimmer(duration = 2200) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true, easing: Easing.linear })
    ).start();
  }, []);
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [-CARD_W, CARD_W] });
  return translateX;
}

// ─────────────────────────────────────────────
// PULSE GLOW HOOK
// ─────────────────────────────────────────────
function usePulse(min = 0.4, max = 1, duration = 2000) {
  const anim = useRef(new Animated.Value(min)).current;

  return anim;
}

// ─────────────────────────────────────────────
// MOUNT ANIMATION HOOK
// ─────────────────────────────────────────────
function useMountAnim(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 600, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(translateY, { toValue: 0, duration: 600, delay, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

// ─────────────────────────────────────────────
// PRESSABLE CARD
// ─────────────────────────────────────────────
function PressCard({ children, style, onPress, delay = 0 }) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const mountStyle = useMountAnim(delay);

  const onPressIn = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 40, bounciness: 2 }),
      Animated.timing(glow, { toValue: 1, duration: 150, useNativeDriver: false }),
    ]).start();
  };
  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }),
      Animated.timing(glow, { toValue: 0, duration: 300, useNativeDriver: false }),
    ]).start();
  };
  const borderColor = glow.interpolate({ inputRange: [0, 1], outputRange: [C.border, C.borderHi] });

  return (
    <Animated.View style={[mountStyle, { transform: [...(mountStyle.transform || []), { scale }] }]}>
      <Animated.View style={[s.card, style, { borderColor }]}>
        <TouchableOpacity onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
          {children}
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// BUDGET RING — with animated fill
// ─────────────────────────────────────────────
function BudgetRing({ pct, color, size = 130 }) {
  const strokeWidth = 11;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const animPct = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animPct, { toValue: pct, duration: 1400, useNativeDriver: false, easing: Easing.out(Easing.cubic) }).start();
  }, [pct]);

  const dashOffset = animPct.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, circumference * (1 - Math.min(Math.max(pct, 0), 1))],
  });

  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <Stop offset="100%" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {/* Outer glow */}
      <Ellipse cx={size / 2} cy={size / 2} rx={size / 2} ry={size / 2} fill="url(#glow)" />
      {/* Track */}
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.surface} strokeWidth={strokeWidth} fill="none" />
      {/* Track inner glow */}
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={1} fill="none" opacity={0.08} />
      {/* Progress */}
      <AnimatedCircle
        cx={size / 2} cy={size / 2} r={r}
        stroke={color} strokeWidth={strokeWidth} fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
      />
    </Svg>
  );
}

// ─────────────────────────────────────────────
// STAT CARD — with number count-up
// ─────────────────────────────────────────────
function StatCard({ label, value, accent, delay }) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const mountStyle = useMountAnim(delay);
  const pulseOpacity = usePulse(0.0, 0.12, 2800);

  const onPressIn = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 50 }),
      Animated.timing(glow, { toValue: 1, duration: 120, useNativeDriver: false }),
    ]).start();
  };
  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }),
      Animated.timing(glow, { toValue: 0, duration: 400, useNativeDriver: false }),
    ]).start();
  };

  const bgGlow = glow.interpolate({ inputRange: [0, 1], outputRange: ["rgba(0,0,0,0)", accent + "22"] });
  const borderC = glow.interpolate({ inputRange: [0, 1], outputRange: [C.border, accent + "55"] });

  return (
    <Animated.View style={[s.statCard, mountStyle, { transform: [...(mountStyle.transform || []), { scale }] }]}>
      <TouchableOpacity onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1} style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 16, backgroundColor: bgGlow }]} />
        {/* Animated glow orb behind */}
        <Animated.View style={[s.statOrb, { backgroundColor: accent, opacity: pulseOpacity }]} />
        <View style={[s.statAccentBar, { backgroundColor: accent }]} />
        <Text style={[s.statLabel, {
          color: accent + "BB",
          textShadowColor: accent,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 6,
        }]}>{label}</Text>
        <Text style={[s.statValue, {
          color: accent === C.gold ? C.gold3 : accent,
          textShadowColor: accent,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 14,
        }]}>{value}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// TRANSACTION ROW — with slide-in
// ─────────────────────────────────────────────
function TxRow({ exp, fmt, index }) {
  const scale = useRef(new Animated.Value(1)).current;
  const mountStyle = useMountAnim(300 + index * 80);
  const cat = getCategoryById(exp.category);

  const onPressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }).start();

  return (
    <Animated.View style={[s.txItem, mountStyle, { transform: [...(mountStyle.transform || []), { scale }] }]}>
      <TouchableOpacity onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1} style={s.txInner}>
        <LinearGradient
          colors={[cat.color + "28", cat.color + "08"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={s.txIcon}
        >
          <CategoryIcon category={exp.category} size={30} />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={[s.txTitle, {
            textShadowColor: C.text,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 6,
          }]}>{exp.title}</Text>
          <Text style={[s.txMeta, {
            color: cat.color + "99",
            textShadowColor: cat.color,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 4,
          }]}>{cat.label} · {new Date(exp.date).toLocaleDateString()}</Text>
        </View>
        <View style={s.txAmountWrap}>
          <Text style={[s.txAmount, {
            textShadowColor: C.danger,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 10,
          }]}>-{fmt(exp.amount)}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// BAR ROW with animated fill
// ─────────────────────────────────────────────
function BarRow({ item, maxCat, fmt, delay }) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const mountStyle = useMountAnim(delay);

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: (item.total / maxCat) * 100,
      duration: 1000,
      delay: delay + 200,
      useNativeDriver: false,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, []);

  const barW = widthAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] });

  return (
    <Animated.View style={[{ marginBottom: 16 }, mountStyle]}>
      <View style={s.barHeader}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={[s.barIconWrap, { backgroundColor: item.color + "20" }]}>
            <CategoryIcon category={item.id} size={18} />
          </View>
          <Text style={[s.barLabel, {
            color: item.color + "CC",
            textShadowColor: item.color,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 6,
          }]}>{item.label}</Text>
        </View>
        <Text style={[s.barVal, {
          color: item.color,
          textShadowColor: item.color,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 10,
        }]}>{fmt(item.total)}</Text>
      </View>
      <View style={s.barTrack}>
        <Animated.View style={[s.barFill, { width: barW, backgroundColor: item.color }]}>
          <LinearGradient
            colors={[item.color + "FF", item.color + "88"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        {/* Glow trail */}
        <Animated.View style={[s.barGlow, { width: barW, shadowColor: item.color }]} />
      </View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// FAB — with animated glow
// ─────────────────────────────────────────────
function FAB({ onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const glowScale = usePulse(1, 1.4, 2000);
  const glowOpacity = usePulse(0.5, 0, 2000);

  const onPressIn = () => Animated.spring(scale, { toValue: 0.88, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 12 }).start();

  return (
    <View style={s.fabWrap}>
      <Animated.View style={[s.fabGlow, { transform: [{ scale: glowScale }], opacity: glowOpacity }]} />
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
          <LinearGradient
            colors={[C.gold2, C.gold]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.fab}
          >
            <Icon name="add" size={28} color="#05070F" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────
// MAIN SCREEN
// ─────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { monthlyExpenses, monthlyTotal, budget, currency, expenses, reload, loading } = useExpenses();
  const [refreshing, setRefreshing] = useState(false);
  const headerStyle = useMountAnim(0);
  const statsStyle = useMountAnim(80);
  const fabPulse = usePulse(0.85, 1, 1800);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  const fmt = (n) => `${currency} ${parseFloat(n).toFixed(2)}`;
  const categoryTotals = getTotalByCategory(monthlyExpenses);
  const maxCat = Math.max(...categoryTotals.map((c) => c.total), 1);
  const recentExpenses = expenses.slice(0, 5);
  const remaining = budget - monthlyTotal;
  const pct = budget > 0 ? Math.min(monthlyTotal / budget, 1) : 0;
  const ringColor = pct > 0.9 ? C.danger : pct > 0.7 ? C.amber : C.gold;
  const pieData = categoryTotals.map((c) => ({ label: c.label, value: c.total, color: c.color }));
  const now = new Date();
  const monthLabel = now.toLocaleString("default", { month: "long", year: "numeric" });

  if (loading) {
    return (
      <View style={[s.root, { alignItems: "center", justifyContent: "center" }]}>
        <LinearGradient colors={[C.bg, C.bgDeep]} style={{ flex: 1, width: "100%", alignItems: "center", justifyContent: "center" }}>
          <AppLogo size={52} />
          <Text style={{ color: C.text2, marginTop: 16, fontSize: 14, letterSpacing: 1 }}>LOADING…</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={s.root}>
      {/* Deep background mesh */}
      <LinearGradient
        colors={[C.bg, "#080C17", C.bgDeep]}
        start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Ambient top glow */}
      <View style={s.ambientGlow} />

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* ── HEADER ── */}
        <Animated.View style={[s.header, headerStyle]}>
          <View style={s.headerLeft}>
            <LinearGradient colors={[C.gold2 + "22", C.gold + "08"]} style={s.logoWrap}>
              <AppLogo size={32} />
            </LinearGradient>
            <View style={{ marginLeft: 12 }}>
              <Text style={[s.appName, {
                textShadowColor: C.gold,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 16,
              }]}>Expensio</Text>
              <Text style={[s.monthLabel, {
                textShadowColor: C.gold,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 4,
                color: C.gold + "88",
              }]}>{monthLabel}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("Settings")}
            style={s.settingsBtn}
            activeOpacity={0.75}
          >
            <LinearGradient colors={[C.card, C.surface]} style={s.settingsBtnInner}>
              <Icon name="settings-outline" size={18} color={C.text2} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── STAT CARDS ── */}
        <Animated.View style={[s.statRow, statsStyle]}>
          <StatCard label="BUDGET"  value={fmt(budget)}             accent={C.gold}    delay={80}  />
          <StatCard label="SPENT"   value={fmt(monthlyTotal)}       accent={C.danger}  delay={150} />
          <StatCard label={remaining >= 0 ? "LEFT" : "OVER"}
                    value={fmt(Math.abs(remaining))}
                    accent={remaining >= 0 ? C.success : C.danger}
                    delay={220} />
        </Animated.View>

        {/* ── PIE CHART ── */}
        {pieData.length > 0 && (
          <PressCard delay={160} style={{ marginHorizontal: 16, marginBottom: 14 }}>
            <Text style={[s.sectionTitle, {
              textShadowColor: C.blue,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8,
              color: C.blue + "CC",
            }]}>Spending by Category</Text>
            <View style={s.chartRow}>
              <PieChart data={pieData} size={160} />
              <View style={s.pieLegend}>
                {categoryTotals.map((c) => (
                  <View key={c.id} style={s.legendItem}>
                    <View style={[s.legendDot, { backgroundColor: c.color, shadowColor: c.color, shadowRadius: 4, shadowOpacity: 0.8 }]} />
                    <Text style={[s.legendText, {
                      color: c.color + "CC",
                      textShadowColor: c.color,
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 5,
                    }]} numberOfLines={1}>{c.label}</Text>
                    <Text style={[s.legendVal, {
                      color: c.color,
                      textShadowColor: c.color,
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 8,
                    }]}>
                      {monthlyTotal > 0 ? ((c.total / monthlyTotal) * 100).toFixed(0) : 0}%
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </PressCard>
        )}

        {/* ── BUDGET RING ── */}
        <PressCard delay={220} style={{ marginHorizontal: 16, marginBottom: 14 }}>
          <Text style={[s.sectionTitle, {
            textShadowColor: C.gold,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 8,
            color: C.gold + "BB",
          }]}>Budget Usage</Text>
          <View style={s.ringWrap}>
            <View style={s.ringContainer}>
              <BudgetRing pct={pct} color={ringColor} size={130} />
              <View style={s.ringCenter}>
                <Text style={[s.ringPct, {
                  color: ringColor,
                  textShadowColor: ringColor,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 18,
                }]}>
                  {(pct * 100).toFixed(0)}%
                </Text>
                <Text style={[s.ringLabel, {
                  color: ringColor + "88",
                  textShadowColor: ringColor,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 6,
                }]}>used</Text>
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 22 }}>
              <View style={s.ringRow}>
                <View style={s.ringDot}>
                  <View style={[s.dotInner, { backgroundColor: C.danger }]} />
                </View>
                <Text style={[s.ringKey, {
                  textShadowColor: C.danger,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 5,
                  color: C.danger + "AA",
                }]}>Spent</Text>
                <Text style={[s.ringKeyVal, {
                  color: C.danger,
                  textShadowColor: C.danger,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 10,
                }]}>{fmt(monthlyTotal)}</Text>
              </View>
              <View style={[s.ringRow, { borderBottomWidth: 0 }]}>
                <View style={s.ringDot}>
                  <View style={[s.dotInner, { backgroundColor: remaining >= 0 ? C.success : C.danger }]} />
                </View>
                <Text style={[s.ringKey, {
                  color: (remaining >= 0 ? C.success : C.danger) + "AA",
                  textShadowColor: remaining >= 0 ? C.success : C.danger,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 5,
                }]}>{remaining >= 0 ? "Remaining" : "Over"}</Text>
                <Text style={[s.ringKeyVal, {
                  color: remaining >= 0 ? C.success : C.danger,
                  textShadowColor: remaining >= 0 ? C.success : C.danger,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 10,
                }]}>
                  {fmt(Math.abs(remaining))}
                </Text>
              </View>
            </View>
          </View>
        </PressCard>

        {/* ── CATEGORY BARS ── */}
        {categoryTotals.length > 0 && (
          <PressCard delay={280} style={{ marginHorizontal: 16, marginBottom: 14 }}>
            <Text style={[s.sectionTitle, {
              textShadowColor: C.amber,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8,
              color: C.amber + "BB",
            }]}>By Category</Text>
            {categoryTotals.map((item, i) => (
              <BarRow key={item.id} item={item} maxCat={maxCat} fmt={fmt} delay={i * 60} />
            ))}
          </PressCard>
        )}

        {/* ── RECENT TRANSACTIONS ── */}
        <PressCard delay={340} style={{ marginHorizontal: 16, marginBottom: 14 }}>
          <View style={s.txHeader}>
            <Text style={[s.sectionTitle, {
              textShadowColor: C.success,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8,
              color: C.success + "BB",
            }]}>Recent Transactions</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("Expenses")}
              style={s.seeAllBtn}
              activeOpacity={0.7}
            >
              <Text style={[s.seeAllText, {
                textShadowColor: C.gold,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 8,
              }]}>See all</Text>
              <Icon name="arrow-forward" size={13} color={C.gold} />
            </TouchableOpacity>
          </View>
          {recentExpenses.length === 0 ? (
            <View style={s.empty}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>💸</Text>
              <Text style={s.emptyText}>No expenses yet.{"\n"}Tap + to add your first one!</Text>
            </View>
          ) : (
            recentExpenses.map((exp, i) => (
              <TxRow key={exp.id} exp={exp} fmt={fmt} index={i} />
            ))
          )}
        </PressCard>
      </ScrollView>

      {/* ── FAB ── */}
      <FAB onPress={() => navigation.navigate("AddExpense")} />
    </View>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  ambientGlow: {
    position: "absolute", top: -60, left: width * 0.1,
    width: width * 0.8, height: 200,
    borderRadius: 100,
    backgroundColor: C.gold,
    opacity: 0.045,
    transform: [{ scaleX: 2 }],
    // blur via shadow
    shadowColor: C.gold, shadowRadius: 80, shadowOpacity: 1,
  },

  // HEADER
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingTop: 58, paddingBottom: 18,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  logoWrap: {
    width: 46, height: 46, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: C.borderHi,
  },
  appName: {
    fontSize: 21, fontWeight: "800", color: C.gold3,
    letterSpacing: 0.4,
    textShadowColor: C.gold + "66", textShadowRadius: 8,
  },
  monthLabel: { fontSize: 11, color: C.text3, marginTop: 1, letterSpacing: 0.5 },
  settingsBtn: { borderRadius: 13, overflow: "hidden" },
  settingsBtnInner: {
    width: 42, height: 42, borderRadius: 13,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: C.border,
  },

  // STATS
  statRow: {
    flexDirection: "row", paddingHorizontal: 16, gap: 10, marginBottom: 16,
  },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
    overflow: "hidden", minHeight: 84,
  },
  statOrb: {
    position: "absolute", top: -14, right: -14,
    width: 52, height: 52, borderRadius: 26,
  },
  statAccentBar: { height: 2.5, width: "100%", borderRadius: 2, marginBottom: 10 },
  statLabel: {
    fontSize: 9.5, letterSpacing: 1.1, color: C.text3,
    marginBottom: 5, textTransform: "uppercase",
    paddingHorizontal: 12,
  },
  statValue: {
    fontSize: 16, fontWeight: "800", color: C.text,
    paddingHorizontal: 12, paddingBottom: 12,
  },

  // CARD
  card: {
    backgroundColor: C.card, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    overflow: "hidden",
  },

  // SECTION TITLE
  sectionTitle: {
    fontSize: 11, fontWeight: "700", color: C.text3,
    textTransform: "uppercase", letterSpacing: 1.2,
    marginBottom: 16, paddingHorizontal: 18, paddingTop: 18,
  },

  // PIE
  chartRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingBottom: 18 },
  pieLegend: { flex: 1, paddingLeft: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendText: { flex: 1, fontSize: 12, color: C.text2 },
  legendVal: { fontSize: 12, fontWeight: "700" },

  // RING
  ringWrap: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingBottom: 18 },
  ringContainer: { width: 130, height: 130, alignItems: "center", justifyContent: "center" },
  ringCenter: { position: "absolute", alignItems: "center" },
  ringPct: { fontSize: 24, fontWeight: "800" },
  ringLabel: { fontSize: 10, color: C.text3, letterSpacing: 0.5 },
  ringRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.border,
    gap: 8,
  },
  ringDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: C.surface, alignItems: "center", justifyContent: "center" },
  dotInner: { width: 6, height: 6, borderRadius: 3 },
  ringKey: { flex: 1, fontSize: 12.5, color: C.text2 },
  ringKeyVal: { fontSize: 13, fontWeight: "700" },

  // BARS
  barHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    marginBottom: 7, paddingHorizontal: 18,
  },
  barIconWrap: { width: 26, height: 26, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  barLabel: { fontSize: 13, color: C.text2 },
  barVal: { fontSize: 13, fontWeight: "700" },
  barTrack: {
    height: 6, backgroundColor: C.surface, borderRadius: 3,
    overflow: "hidden", marginHorizontal: 18,
  },
  barFill: { height: 6, borderRadius: 3 },
  barGlow: {
    position: "absolute", top: 0, left: 0,
    height: 6, borderRadius: 3,
    shadowRadius: 6, shadowOpacity: 0.6, elevation: 3,
  },

  // TRANSACTIONS
  txHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 18, paddingTop: 18, marginBottom: 4,
  },
  seeAllBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  seeAllText: { color: C.gold, fontSize: 12.5, fontWeight: "600" },
  txItem: {
    borderBottomWidth: 1, borderBottomColor: C.border,
    marginHorizontal: 4,
  },
  txInner: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 13, paddingHorizontal: 14, gap: 12,
  },
  txIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  txTitle: { fontSize: 14, fontWeight: "600", color: C.text },
  txMeta: { fontSize: 11.5, color: C.text3, marginTop: 2 },
  txAmountWrap: {
    backgroundColor: C.dangerG, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  txAmount: { fontSize: 13.5, fontWeight: "700", color: C.danger },

  // EMPTY
  empty: { alignItems: "center", paddingVertical: 34, paddingHorizontal: 18 },
  emptyText: { color: C.text3, textAlign: "center", fontSize: 14, lineHeight: 21 },

  // FAB
  fabWrap: { position: "absolute", bottom: 30, right: 22, alignItems: "center", justifyContent: "center" },
  fabGlow: {
    position: "absolute",
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: C.gold,
    shadowColor: C.gold, shadowRadius: 20, shadowOpacity: 0.8,
  },
  fab: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: "center", justifyContent: "center",
    shadowColor: C.gold, shadowRadius: 16, shadowOpacity: 0.5, elevation: 10,
  },
});