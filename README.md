# Expensio — Premium Expense Tracker v2.0

A beautifully redesigned React Native / Expo expense tracker with premium dark UI, custom SVG logos, pie chart statistics, and full user input support.

## ✨ What's New in v2.0
- **Premium dark UI** — deep navy/black with gold accents throughout
- **Custom SVG logos** — app logo + 8 unique category icons (all in `src/assets/logos/`)
- **Pie chart** — visual spending breakdown by category on the Dashboard
- **Budget doughnut ring** — color-coded usage gauge (gold → amber → red)
- **Category progress bars** — proportional horizontal bars with icons
- **Currency setting** — choose any symbol ($, £, €, ¥, etc.)
- **Premium navigation** — gold active tab, refined bottom bar

## 📁 Project Structure
```
ExpensioApp/
├── App.js                          # Root navigator
├── app.json                        # Expo config
├── metro.config.js                 # SVG transformer config
├── package.json
├── assets/                         # Expo app icons & splash
├── src/
│   ├── assets/logos/               # SVG logos
│   │   ├── logo.svg                # App brand mark
│   │   ├── food.svg
│   │   ├── transport.svg
│   │   ├── shopping.svg
│   │   ├── health.svg
│   │   ├── entertainment.svg
│   │   ├── bills.svg
│   │   ├── education.svg
│   │   └── other.svg
│   ├── components/
│   │   ├── Icon.js                 # SVG nav icons
│   │   ├── Logo.js                 # AppLogo + CategoryIcon components
│   │   └── PieChart.js             # Custom SVG pie chart
│   ├── context/
│   │   └── ExpenseContext.js       # Global state (expenses, budget, currency)
│   ├── screens/
│   │   ├── HomeScreen.js           # Dashboard with charts & stats
│   │   ├── ExpensesScreen.js       # All expenses with search & filter
│   │   ├── AddExpenseScreen.js     # Add / Edit expense form
│   │   └── SettingsScreen.js       # Budget, currency, clear data
│   └── utils/
│       └── storage.js              # AsyncStorage helpers + CATEGORIES
```

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start Expo
npx expo start
```

Then press `i` for iOS simulator, `a` for Android, or scan QR with Expo Go.

## 📦 Key Dependencies
- `expo` ~51
- `react-native-svg` + `react-native-svg-transformer` — for SVG logos & pie chart
- `expo-linear-gradient` — screen backgrounds
- `@react-native-async-storage/async-storage` — local data persistence
- `@react-navigation/native` + stack + bottom-tabs — navigation
