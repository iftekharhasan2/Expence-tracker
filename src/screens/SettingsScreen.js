import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  Alert, ScrollView, StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "../components/Icon";
import { AppLogo } from "../components/Logo";
import { useExpenses } from "../context/ExpenseContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SettingsScreen({ navigation }) {
  const { budget, currency, updateBudget, updateCurrency, expenses, reload } = useExpenses();
  const [newBudget,   setNewBudget]   = useState(budget.toString());
  const [newCurrency, setNewCurrency] = useState(currency);

  const handleSave = async () => {
    const val = parseFloat(newBudget);
    if (isNaN(val) || val <= 0) return Alert.alert("Invalid", "Please enter a valid budget amount.");
    await updateBudget(val);
    await updateCurrency(newCurrency.trim() || "$");
    Alert.alert("Saved ✓", "Your settings have been updated.");
  };

  const handleClearAll = () =>
    Alert.alert("Clear All Data", "This will delete all expenses. Cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear All", style: "destructive", onPress: async () => {
          await AsyncStorage.clear();
          await reload();
          Alert.alert("Done", "All data has been cleared.");
        }
      },
    ]);

  const totalAllTime = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const avgExpense   = expenses.length ? totalAllTime / expenses.length : 0;
  const fmt = (n) => `${newCurrency || currency}${parseFloat(n).toFixed(2)}`;

  return (
    <View style={s.root}>
      <LinearGradient colors={["#0A0D14", "#111520"]} style={{ flex: 1 }}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Icon name="arrow-back" size={22} color="#8892AA" />
          </TouchableOpacity>
          <AppLogo size={30} />
          <Text style={s.headerTitle}>Settings</Text>
          <View style={{ flex: 1 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>

          {/* Stats */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Overview</Text>
            <View style={s.statsRow}>
              <View style={s.statBox}>
                <Text style={[s.statVal, { color: "#C9A84C" }]}>{expenses.length}</Text>
                <Text style={s.statKey}>Entries</Text>
              </View>
              <View style={[s.statBox, s.statBorder]}>
                <Text style={[s.statVal, { color: "#F27070" }]}>{fmt(totalAllTime)}</Text>
                <Text style={s.statKey}>All-Time</Text>
              </View>
              <View style={s.statBox}>
                <Text style={[s.statVal, { color: "#52D9A0" }]}>{fmt(avgExpense)}</Text>
                <Text style={s.statKey}>Avg/Expense</Text>
              </View>
            </View>
          </View>

          {/* Budget */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Monthly Budget</Text>
            <Text style={s.cardDesc}>Set your spending limit for each month</Text>
            <View style={s.inputRow}>
              <Text style={s.inputPrefix}>{newCurrency || "$"}</Text>
              <TextInput
                value={newBudget}
                onChangeText={setNewBudget}
                keyboardType="decimal-pad"
                style={s.inputInRow}
                placeholderTextColor="#3A4055"
                placeholder="300"
              />
            </View>
          </View>

          {/* Currency */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Currency Symbol</Text>
            <Text style={s.cardDesc}>Used across the whole app</Text>
            <TextInput
              value={newCurrency}
              onChangeText={setNewCurrency}
              style={[s.input, { marginTop: 12, paddingHorizontal: 16 }]}
              placeholder="$ £ € ¥"
              placeholderTextColor="#3A4055"
              maxLength={3}
            />
          </View>

          {/* Save */}
          <TouchableOpacity onPress={handleSave} style={s.saveBtn}>
            <Text style={s.saveBtnText}>Save Settings</Text>
          </TouchableOpacity>

          {/* Danger Zone */}
          <View style={[s.card, { borderColor: "rgba(242,112,112,0.25)", marginTop: 24 }]}>
            <Text style={[s.cardTitle, { color: "#F27070" }]}>Danger Zone</Text>
            <Text style={s.cardDesc}>This action cannot be undone.</Text>
            <TouchableOpacity onPress={handleClearAll} style={s.dangerBtn}>
              <Icon name="trash-outline" size={16} color="#F27070" />
              <Text style={s.dangerBtnText}>Clear All Data</Text>
            </TouchableOpacity>
          </View>

          <Text style={s.version}>Expensio v2.0 — Premium Tracker</Text>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0D14" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.07)" },
  backBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: "#181E2E", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#F0F4FF" },
  card: { backgroundColor: "#181E2E", borderRadius: 18, padding: 20, marginBottom: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#F0F4FF", marginBottom: 4 },
  cardDesc: { fontSize: 13, color: "#5A6478", marginBottom: 4 },
  statsRow: { flexDirection: "row", marginTop: 12 },
  statBox: { flex: 1, alignItems: "center" },
  statBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  statVal: { fontSize: 20, fontWeight: "700" },
  statKey: { fontSize: 11, color: "#5A6478", marginTop: 4, textTransform: "uppercase", letterSpacing: 0.06 },
  inputRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#111520", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 12, paddingHorizontal: 14, marginTop: 12 },
  inputPrefix: { fontSize: 20, color: "#C9A84C", fontWeight: "300", marginRight: 6 },
  input: { flex: 1, paddingVertical: 13, fontSize: 16, color: "#F0F4FF", backgroundColor: "#111520", borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  inputInRow: { flex: 1, paddingVertical: 13, fontSize: 16, color: "#F0F4FF", backgroundColor: "transparent", borderWidth: 0 },
  saveBtn: { backgroundColor: "#C9A84C", borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 4 },
  saveBtnText: { fontSize: 16, fontWeight: "700", color: "#0A0D14" },
  dangerBtn: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: "rgba(242,112,112,0.3)", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, marginTop: 12 },
  dangerBtnText: { fontSize: 14, fontWeight: "600", color: "#F27070" },
  version: { textAlign: "center", color: "#3A4055", fontSize: 12, marginTop: 20 },
});
