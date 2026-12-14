import { createContext, useContext } from "react";
import type { Settings, Transaction } from "../types";
export const StoreContext = createContext<{
  settings: Settings;
  transactions: Transaction[];
  saveSettings: (s: Settings) => void;
  saveTransaction: (t: Transaction) => void;
  reset: () => void;
}>(null!);
export const useStore = () => useContext(StoreContext);
