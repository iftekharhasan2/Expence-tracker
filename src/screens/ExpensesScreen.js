import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  Alert, TextInput, StyleSheet, Dimensions,
  Animated, Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "../components/Icon";
import { AppLogo, CategoryIcon } from "../components/Logo";
import { useExpenses } from "../context/ExpenseContext";
import { getCategoryById, CATEGORIES } from "../utils/storage";

// ─────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────
const C = {
  bg:        "#05070F",
  bgDeep:    "#030509",
  card:      "#0C1120",
  cardHover: "#111828",
  surface:   "#080C17",
  border:    "rgba(255,255,255,0.055)",
  borderHi:  "rgba(201,168,76,0.3)",
  text:      "#EDF1FF",
  text2:     "#7884A4",
  text3:     "#38445C",
  gold:      "#C9A84C",
  gold2:     "#F0D080",
  gold3:     "#F5E090",
  danger:    "#FF6B6B",
  dangerDim: "rgba(255,107,107,0.12)",
  dangerBrd: "rgba(255,107,107,0.28)",
  success:   "#50E0A8",
  amber:     "#F5A833",
  blue:      "#6B9FFF",
  blueDim:   "rgba(107,159,255,0.1)",
};

const { width } = Dimensions.get("window");
const FILTERS = ["All", ...CATEGORIES.map((c) => c.label)];

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────
function useMountAnim(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 550, delay,
        useNativeDriver: true, easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(translateY, {
        toValue: 0, duration: 550, delay,
        useNativeDriver: true, easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

function usePulse(min = 0.3, max = 0.9, duration = 2200) {
  const anim = useRef(new Animated.Value(min)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: max, duration, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(anim, { toValue: min, duration, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    ).start();
  }, []);
  return anim;
}

// ─────────────────────────────────────────────
// FILTER PILL
// ─────────────────────────────────────────────
function FilterPill({ item, active, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const bgAnim = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: active ? 1 : 0, duration: 220,
      useNativeDriver: false,
    }).start();
  }, [active]);

  const catId = CATEGORIES.find((c) => c.label === item)?.id || "other";
  const catColor = CATEGORIES.find((c) => c.label === item)?.color || C.gold;

  const onPressIn = () => Animated.spring(scale, { toValue: 0.92, useNativeDriver: true, speed: 50 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start();

  const borderColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [C.border, item === "All" ? C.borderHi : catColor + "77"],
  });
  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(12,17,32,0)", item === "All" ? "rgba(201,168,76,0.12)" : catColor + "18"],
  });

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
        <Animated.View style={[s.pill, { borderColor, backgroundColor: bgColor }]}>
          {item !== "All" && <CategoryIcon category={catId} size={14} />}
          {item === "All" && (
            <View style={s.allDot}>
              <View style={[s.allDotInner, { opacity: active ? 1 : 0.4 }]} />
            </View>
          )}
          <Text style={[
            s.pillText,
            active && {
              color: item === "All" ? C.gold3 : catColor,
              textShadowColor: item === "All" ? C.gold : catColor,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 7,
            },
          ]}>{item}</Text>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// EXPENSE ROW
// ─────────────────────────────────────────────
function ExpenseRow({ item, fmt, onEdit, onDelete, index }) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const mountStyle = useMountAnim(index * 55);
  const cat = getCategoryById(item.category);

  const onPressIn = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 50 }),
      Animated.timing(glow, { toValue: 1, duration: 140, useNativeDriver: false }),
    ]).start();
  };
  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }),
      Animated.timing(glow, { toValue: 0, duration: 300, useNativeDriver: false }),
    ]).start();
  };

  const borderColor = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [C.border, cat.color + "44"],
  });

  return (
    <Animated.View style={[mountStyle, { transform: [...(mountStyle.transform || []), { scale }], marginBottom: 9 }]}>
      <Animated.View style={[s.txCard, { borderColor }]}>
        <TouchableOpacity onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
          {/* Category color left accent */}
          <View style={[s.txAccent, { backgroundColor: cat.color }]} />

          <View style={s.txInner}>
            {/* Icon */}
            <LinearGradient
              colors={[cat.color + "30", cat.color + "0A"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={s.txIcon}
            >
              <CategoryIcon category={item.category} size={28} />
            </LinearGradient>

            {/* Text */}
            <View style={{ flex: 1 }}>
              <Text style={[s.txTitle, {
                textShadowColor: C.text,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 5,
              }]} numberOfLines={1}>{item.title}</Text>

              <View style={s.txMetaRow}>
                <View style={[s.catBadge, { backgroundColor: cat.color + "18", borderColor: cat.color + "33" }]}>
                  <Text style={[s.catBadgeText, {
                    color: cat.color,
                    textShadowColor: cat.color,
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: 5,
                  }]}>{cat.label}</Text>
                </View>
                <Text style={s.txDate}>
                  {new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </Text>
              </View>

              {item.note ? (
                <Text style={s.txNote} numberOfLines={1}>"{item.note}"</Text>
              ) : null}
            </View>

            {/* Right side */}
            <View style={s.txRight}>
              <View style={s.txAmountBadge}>
                <Text style={[s.txAmount, {
                  textShadowColor: C.danger,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 10,
                }]}>−{fmt(item.amount)}</Text>
              </View>

              <View style={s.actionRow}>
                <TouchableOpacity style={s.editBtn} onPress={onEdit} activeOpacity={0.7}>
                  <Icon name="pencil-outline" size={13} color={C.blue} />
                </TouchableOpacity>
                <TouchableOpacity style={s.delBtn} onPress={onDelete} activeOpacity={0.7}>
                  <Icon name="trash-outline" size={13} color={C.danger} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// SUMMARY BAR
// ─────────────────────────────────────────────
function SummaryBar({ count, total, fmt, mountStyle }) {
  return (
    <Animated.View style={[s.summaryBar, mountStyle]}>
      <View style={s.summaryItem}>
        <Text style={[s.summaryLabel, {
          textShadowColor: C.blue,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 5,
          color: C.blue,
        }]}>TRANSACTIONS</Text>
        <Text style={[s.summaryValue, {
          textShadowColor: C.text,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 6,
        }]}>{count}</Text>
      </View>
      <View style={s.summaryDivider} />
      <View style={s.summaryItem}>
        <Text style={[s.summaryLabel, {
          textShadowColor: C.danger,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 5,
          color: C.danger,
        }]}>TOTAL SPENT</Text>
        <Text style={[s.summaryValue, {
          color: C.danger,
          textShadowColor: C.danger,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 10,
        }]}>{fmt(total)}</Text>
      </View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// MAIN SCREEN
// ─────────────────────────────────────────────
export default function ExpensesScreen({ navigation }) {
  const { expenses, removeExpense, currency } = useExpenses();
  const [search, setSearch]       = useState("");
  const [activeFilter, setFilter] = useState("All");
  const [searchFocused, setSearchFocused] = useState(false);

  const headerStyle    = useMountAnim(0);
  const summaryStyle   = useMountAnim(80);
  const searchStyle    = useMountAnim(130);
  const filtersStyle   = useMountAnim(180);
  const searchGlow     = useRef(new Animated.Value(0)).current;
  const fabScale       = useRef(new Animated.Value(1)).current;
  const fabPulse       = usePulse(1, 1.35, 2000);
  const fabGlowOpacity = usePulse(0.45, 0, 2000);

  const fmt = (n) => `${currency}${parseFloat(n).toFixed(2)}`;

  const filtered = expenses.filter((e) => {
    const ms = e.title.toLowerCase().includes(search.toLowerCase()) ||
               (e.note || "").toLowerCase().includes(search.toLowerCase());
    const mc = activeFilter === "All" || getCategoryById(e.category).label === activeFilter;
    return ms && mc;
  });

  const totalFiltered = filtered.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const handleDelete = (id) =>
    Alert.alert("Delete Expense", "Remove this transaction permanently?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => removeExpense(id) },
    ]);

  const onSearchFocus = () => {
    setSearchFocused(true);
    Animated.timing(searchGlow, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  };
  const onSearchBlur = () => {
    setSearchFocused(false);
    Animated.timing(searchGlow, { toValue: 0, duration: 300, useNativeDriver: false }).start();
  };

  const searchBorder = searchGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [C.border, C.borderHi],
  });

  const onFabPressIn = () => Animated.spring(fabScale, { toValue: 0.88, useNativeDriver: true, speed: 50 }).start();
  const onFabPressOut = () => Animated.spring(fabScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 12 }).start();

  const renderItem = useCallback(({ item, index }) => (
    <ExpenseRow
      item={item}
      fmt={fmt}
      index={index}
      onEdit={() => navigation.navigate("AddExpense", { expense: item })}
      onDelete={() => handleDelete(item.id)}
    />
  ), [expenses]);

  return (
    <View style={s.root}>
      {/* Background layers */}
      <LinearGradient
        colors={[C.bg, "#080C18", C.bgDeep]}
        start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Ambient glow */}
      <View style={s.ambientGlow} />

      {/* ── HEADER ── */}
      <Animated.View style={[s.header, headerStyle]}>
        <LinearGradient colors={[C.gold2 + "20", C.gold + "06"]} style={s.logoWrap}>
          <AppLogo size={28} />
        </LinearGradient>
        <View style={{ marginLeft: 12, flex: 1 }}>
          <Text style={[s.headerTitle, {
            textShadowColor: C.text,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 8,
          }]}>All Expenses</Text>
          <Text style={[s.headerSub, {
            color: C.gold + "88",
            textShadowColor: C.gold,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 4,
          }]}>Your financial record</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate("AddExpense")}
          onPressIn={onFabPressIn} onPressOut={onFabPressOut}
          activeOpacity={1}
        >
          <Animated.View style={{ transform: [{ scale: fabScale }] }}>
            <LinearGradient
              colors={[C.gold2, C.gold]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={s.addBtn}
            >
              <Icon name="add" size={20} color={C.bg} />
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      {/* ── SUMMARY BAR ── */}
      <SummaryBar count={filtered.length} total={totalFiltered} fmt={fmt} mountStyle={summaryStyle} />

      {/* ── SEARCH ── */}
      <Animated.View style={[s.searchWrap, searchStyle]}>
        <Animated.View style={[s.searchBar, { borderColor: searchBorder }]}>
          <Icon name="search-outline" size={15} color={searchFocused ? C.gold : C.text3} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            placeholder="Search by title or note…"
            placeholderTextColor={C.text3}
            style={s.searchInput}
            selectionColor={C.gold}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <View style={s.clearBtn}>
                <Icon name="close" size={12} color={C.text2} />
              </View>
            </TouchableOpacity>
          )}
        </Animated.View>
      </Animated.View>

      {/* ── FILTER PILLS ── */}
      <Animated.View style={filtersStyle}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(i) => i}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
          renderItem={({ item }) => (
            <FilterPill
              item={item}
              active={activeFilter === item}
              onPress={() => setFilter(item)}
            />
          )}
        />
      </Animated.View>

      {/* ── LIST ── */}
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110, paddingTop: 4 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <View style={s.emptyIconWrap}>
              <Text style={{ fontSize: 36 }}>🔍</Text>
            </View>
            <Text style={[s.emptyTitle, {
              textShadowColor: C.text,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8,
            }]}>No results found</Text>
            <Text style={s.emptySubtitle}>Try a different search or filter</Text>
          </View>
        }
      />

      {/* ── FAB ── */}
      <View style={s.fabWrap}>
        <Animated.View style={[s.fabGlow, { transform: [{ scale: fabPulse }], opacity: fabGlowOpacity }]} />
        <Animated.View style={{ transform: [{ scale: fabScale }] }}>
          <TouchableOpacity
            onPress={() => navigation.navigate("AddExpense")}
            onPressIn={onFabPressIn} onPressOut={onFabPressOut}
            activeOpacity={1}
          >
            <LinearGradient colors={[C.gold2, C.gold]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.fab}>
              <Icon name="add" size={26} color={C.bg} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  ambientGlow: {
    position: "absolute", top: -40, right: -20,
    width: 200, height: 180, borderRadius: 100,
    backgroundColor: C.gold,
    opacity: 0.01,
    transform: [{ scaleX: 1.5 }],
  },

  // HEADER
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  logoWrap: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "rgba(201,168,76,0.2)",
  },
  headerTitle: { fontSize: 19, fontWeight: "800", color: C.text, letterSpacing: 0.2 },
  headerSub: { fontSize: 11, marginTop: 1, letterSpacing: 0.4 },
  addBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
    shadowColor: C.gold, shadowRadius: 10, shadowOpacity: 0.4, elevation: 6,
  },

  // SUMMARY BAR
  summaryBar: {
    flexDirection: "row", marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    backgroundColor: C.card, borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
    overflow: "hidden",
  },
  summaryItem: { flex: 1, paddingVertical: 12, paddingHorizontal: 16 },
  summaryDivider: { width: 1, backgroundColor: C.border, marginVertical: 10 },
  summaryLabel: {
    fontSize: 9, fontWeight: "700", letterSpacing: 1.2,
    textTransform: "uppercase", marginBottom: 4,
  },
  summaryValue: { fontSize: 17, fontWeight: "800", color: C.text },

  // SEARCH
  searchWrap: { paddingHorizontal: 16, marginTop: 10 },
  searchBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: C.card,
    borderWidth: 1, borderRadius: 13,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: C.text },
  clearBtn: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: C.surface,
    alignItems: "center", justifyContent: "center",
  },

  // PILLS
  pill: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 13, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1,
  },
  allDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "rgba(201,168,76,0.2)", alignItems: "center", justifyContent: "center" },
  allDotInner: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.gold },
  pillText: { fontSize: 12, fontWeight: "600", color: C.text2 },

  // TX CARD
  txCard: {
    backgroundColor: C.card, borderRadius: 16,
    borderWidth: 1, overflow: "hidden",
  },
  txAccent: { position: "absolute", left: 0, top: 0, bottom: 0, width: 3, borderRadius: 2 },
  txInner: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 13, paddingLeft: 18, paddingRight: 14, gap: 12,
  },
  txIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  txTitle: { fontSize: 14, fontWeight: "700", color: C.text, marginBottom: 5 },
  txMetaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  catBadge: {
    borderWidth: 1, borderRadius: 5,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  catBadgeText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4 },
  txDate: { fontSize: 11, color: C.text3 },
  txNote: { fontSize: 11, color: C.text3, marginTop: 4, fontStyle: "italic" },

  txRight: { alignItems: "flex-end", gap: 8 },
  txAmountBadge: {
    backgroundColor: C.dangerDim, borderWidth: 1, borderColor: C.dangerBrd,
    borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4,
  },
  txAmount: { fontSize: 13, fontWeight: "800", color: C.danger },
  actionRow: { flexDirection: "row", gap: 6 },
  editBtn: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: C.blueDim,
    borderWidth: 1, borderColor: C.blue + "33",
    alignItems: "center", justifyContent: "center",
  },
  delBtn: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: C.dangerDim,
    borderWidth: 1, borderColor: C.dangerBrd,
    alignItems: "center", justifyContent: "center",
  },

  // EMPTY
  empty: { alignItems: "center", paddingTop: 64 },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    alignItems: "center", justifyContent: "center", marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: C.text, marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: C.text3 },

  // FAB
  fabWrap: { position: "absolute", bottom: 28, right: 22, alignItems: "center", justifyContent: "center" },
  fabGlow: {
    position: "absolute", width: 58, height: 58, borderRadius: 29,
    backgroundColor: C.gold,
    shadowColor: C.gold, shadowRadius: 20, shadowOpacity: 1,
  },
  fab: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: "center", justifyContent: "center",
    shadowColor: C.gold, shadowRadius: 14, shadowOpacity: 0.5, elevation: 10,
  },
});