import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, KeyboardAvoidingView, Platform, StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "../components/Icon";
import { AppLogo, CategoryIcon } from "../components/Logo";
import { useExpenses } from "../context/ExpenseContext";
import { CATEGORIES } from "../utils/storage";

export default function AddExpenseScreen({ navigation, route }) {
  const editingExpense = route?.params?.expense;
  const { addExpense, editExpense, currency } = useExpenses();

  const [title,    setTitle]    = useState(editingExpense?.title    || "");
  const [amount,   setAmount]   = useState(editingExpense?.amount?.toString() || "");
  const [category, setCategory] = useState(editingExpense?.category || "food");
  const [note,     setNote]     = useState(editingExpense?.note     || "");
  const [date,     setDate]     = useState(editingExpense?.date     || new Date().toISOString().slice(0, 10));
  const [loading,  setLoading]  = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert("Error", "Please enter a title.");
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0)
      return Alert.alert("Error", "Please enter a valid amount.");
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date) || isNaN(new Date(date).getTime()))
      return Alert.alert("Error", "Please enter a valid date in YYYY-MM-DD format.");
    setLoading(true);
    const data = { title: title.trim(), amount: parseFloat(amount), category, note: note.trim(), date };
    if (editingExpense) await editExpense(editingExpense.id, data);
    else                await addExpense(data);
    setLoading(false);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <LinearGradient colors={["#0A0D14", "#111520"]} style={{ flex: 1 }}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Icon name="arrow-back" size={22} color="#8892AA" />
          </TouchableOpacity>
          <AppLogo size={30} />
          <Text style={s.headerTitle}>{editingExpense ? "Edit Expense" : "New Expense"}</Text>
          <View style={{ flex: 1 }} />
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Amount Block */}
          <View style={s.amountBlock}>
            <Text style={s.amountLabel}>AMOUNT</Text>
            <View style={s.amountRow}>
              <Text style={s.currencySym}>{currency}</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#3A4055"
                style={s.amountInput}
              />
            </View>
          </View>

          <View style={s.form}>
            {/* Title */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>TITLE</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Coffee, Lunch, Taxi…"
                placeholderTextColor="#3A4055"
                style={s.input}
              />
            </View>

            {/* Date */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>DATE</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#3A4055"
                style={s.input}
              />
            </View>

            {/* Category */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>CATEGORY</Text>
              <View style={s.catGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    style={[s.catBtn, category === cat.id && { borderColor: cat.color, backgroundColor: cat.color + "18" }]}
                  >
                    <CategoryIcon category={cat.id} size={28} />
                    <Text style={[s.catLabel, category === cat.id && { color: cat.color }]}>
                      {cat.label.split(" ")[0]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Note */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>NOTE (OPTIONAL)</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Add a note…"
                placeholderTextColor="#3A4055"
                style={[s.input, { height: 72, textAlignVertical: "top", paddingTop: 12 }]}
                multiline
              />
            </View>

            {/* Save */}
            <TouchableOpacity onPress={handleSave} disabled={loading} style={s.saveBtn}>
              <Text style={s.saveBtnText}>
                {loading ? "Saving…" : editingExpense ? "Update Expense" : "Add Expense"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0D14" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.07)" },
  backBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: "#181E2E", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#F0F4FF" },
  amountBlock: { margin: 20, backgroundColor: "#181E2E", borderRadius: 18, padding: 24, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.07)" },
  amountLabel: { fontSize: 11, letterSpacing: 0.12, textTransform: "uppercase", color: "#5A6478", marginBottom: 10 },
  amountRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  currencySym: { fontSize: 32, color: "#C9A84C", fontWeight: "300" },
  amountInput: { fontSize: 44, fontWeight: "700", color: "#F0F4FF", minWidth: 140, textAlign: "center" },
  form: { paddingHorizontal: 20, paddingBottom: 40 },
  fieldGroup: { marginBottom: 18 },
  fieldLabel: { fontSize: 11, letterSpacing: 0.1, textTransform: "uppercase", color: "#5A6478", marginBottom: 8 },
  input: { backgroundColor: "#181E2E", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: "#F0F4FF" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catBtn: { width: "22%", padding: 10, borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", backgroundColor: "#181E2E", alignItems: "center" },
  catLabel: { fontSize: 10, color: "#5A6478", marginTop: 4 },
  saveBtn: { backgroundColor: "#C9A84C", borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  saveBtnText: { fontSize: 16, fontWeight: "700", color: "#0A0D14" },
});
