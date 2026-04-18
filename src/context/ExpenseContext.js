import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getExpenses, saveExpense, deleteExpense, updateExpense,
  getBudget, saveBudget, getCurrency, saveCurrency,
  getMonthlyExpenses,
} from "../utils/storage";

const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const [expenses,  setExpenses]  = useState([]);
  const [budget,    setBudget]    = useState();
  const [currency,  setCurrency]  = useState("$");
  const [loading,   setLoading]   = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const [exp, bud, cur] = await Promise.all([getExpenses(), getBudget(), getCurrency()]);
    setExpenses(exp);
    setBudget(bud);
    setCurrency(cur);
    setLoading(false);
  };

  const addExpense    = async (e)    => { const u = await saveExpense(e);         setExpenses(u); };
  const removeExpense = async (id)   => { const u = await deleteExpense(id);      setExpenses(u); };
  const editExpense   = async (id,d) => { const u = await updateExpense(id, d);   setExpenses(u); };

  const updateBudget = async (amount) => {
    await saveBudget(amount);
    setBudget(amount);
  };

  const updateCurrency = async (symbol) => {
    await saveCurrency(symbol);
    setCurrency(symbol);
  };

  const monthlyExpenses = getMonthlyExpenses(expenses);
  const monthlyTotal    = monthlyExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);

  return (
    <ExpenseContext.Provider value={{
      expenses, budget, currency, loading,
      monthlyExpenses, monthlyTotal,
      addExpense, removeExpense, editExpense,
      updateBudget, updateCurrency,
      reload: loadData,
    }}>
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => useContext(ExpenseContext);
