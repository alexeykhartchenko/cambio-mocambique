export const FIREBASE_CONFIG = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "YOUR_APP_ID"
};

export const EXCHANGE_RATE_API = {
  baseUrl: "https://api.exchangerate-api.com/v4/latest",
  apiKey: process.env.REACT_APP_EXCHANGE_RATE_API_KEY || "",
  backupUrl: "https://api.freecurrencyapi.com/v1/latest",
  backupApiKey: process.env.REACT_APP_BACKUP_API_KEY || ""
};

export const APP_CONFIG = {
  appName: "Cambio Moçambique",
  baseCurrency: "MZN",
  defaultLocale: "pt-MZ",
  timezone: "Africa/Maputo",
  dateFormat: "dd/MM/yyyy",
  decimalSeparator: ",",
  thousandSeparator: "."
};
