import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ExpenseProvider } from "./src/context/ExpenseContext";
import Icon from "./src/components/Icon";

import HomeScreen     from "./src/screens/HomeScreen";
import ExpensesScreen from "./src/screens/ExpensesScreen";
import AddExpenseScreen from "./src/screens/AddExpenseScreen";
import SettingsScreen from "./src/screens/SettingsScreen";

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#111520",
          borderTopColor: "rgba(255,255,255,0.07)",
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor:   "#C9A84C",
        tabBarInactiveTintColor: "#5A6478",
        tabBarIcon: ({ focused, color }) => {
          const icons = {
            Dashboard: focused ? "home" : "home-outline",
            Expenses:  focused ? "list" : "list-outline",
          };
          return <Icon name={icons[route.name]} size={22} color={color} />;
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      })}
    >
      <Tab.Screen name="Dashboard" component={HomeScreen} />
      <Tab.Screen name="Expenses"  component={ExpensesScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ExpenseProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main"       component={TabNavigator} />
            <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
            <Stack.Screen name="Settings"   component={SettingsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ExpenseProvider>
    </SafeAreaProvider>
  );
}
