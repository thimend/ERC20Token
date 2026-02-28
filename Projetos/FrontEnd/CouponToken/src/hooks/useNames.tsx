import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "coupon-names";

export type NameType = "person" | "establishment";

export interface NameEntry {
  name: string;
  type: NameType;
}

function loadFromStorage(): Map<string, NameEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Map();
    const arr = JSON.parse(raw) as [string, NameEntry][];
    return new Map(arr);
  } catch {
    return new Map();
  }
}

function saveToStorage(map: Map<string, NameEntry>) {
  const arr = Array.from(map.entries());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

export interface UseNamesReturn {
  getName: (address: string) => string | null;
  setName: (address: string, name: string, type: NameType) => void;
  removeName: (address: string) => void;
  getAllNames: () => Map<string, NameEntry>;
  exportToCSV: () => string;
  importFromCSV: (csv: string) => void;
  downloadCSV: () => void;
}

const NamesContext = createContext<UseNamesReturn | null>(null);

export function NamesProvider({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<Map<string, NameEntry>>(loadFromStorage);

  useEffect(() => {
    saveToStorage(map);
  }, [map]);

  const getName = useCallback(
    (address: string): string | null => {
      const key = address.toLowerCase();
      return map.get(key)?.name ?? null;
    },
    [map]
  );

  const setName = useCallback((address: string, name: string, type: NameType) => {
    if (!name.trim()) return;
    setMap((prev) => {
      const next = new Map(prev);
      next.set(address.toLowerCase(), { name: name.trim(), type });
      return next;
    });
  }, []);

  const removeName = useCallback((address: string) => {
    setMap((prev) => {
      const next = new Map(prev);
      next.delete(address.toLowerCase());
      return next;
    });
  }, []);

  const getAllNames = useCallback(() => map, [map]);

  const exportToCSV = useCallback((): string => {
    const rows: string[] = ["address,name,type"];
    for (const [addr, entry] of map.entries()) {
      const escaped = entry.name.replace(/"/g, '""');
      rows.push(`${addr},"${escaped}",${entry.type}`);
    }
    return rows.join("\n");
  }, [map]);

  const importFromCSV = useCallback((csv: string) => {
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length < 2) return;
    const header = lines[0].toLowerCase();
    if (!header.includes("address") || !header.includes("name") || !header.includes("type"))
      return;
    const next = new Map(map);
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const addrMatch = line.match(/^(0x[a-fA-F0-9]{40})/);
      if (!addrMatch) continue;
      const addr = addrMatch[1].toLowerCase();
      const rest = line.slice(addr.length + 1);
      let name = "";
      let typeVal: NameType = "person";
      if (rest.startsWith('"')) {
        const endQuote = rest.indexOf('"', 1);
        if (endQuote > 0) {
          name = rest.slice(1, endQuote).replace(/""/g, '"').trim();
          const after = rest.slice(endQuote + 1).replace(/^,/, "").trim();
          typeVal = (after === "establishment" ? "establishment" : "person") as NameType;
        }
      } else {
        const parts = rest.split(",");
        name = (parts[0] ?? "").trim();
        typeVal = (parts[1]?.trim() === "establishment" ? "establishment" : "person") as NameType;
      }
      if (name) next.set(addr, { name, type: typeVal });
    }
    setMap(next);
  }, [map]);

  const downloadCSV = useCallback(() => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cupom-nomes.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [exportToCSV]);

  const value: UseNamesReturn = {
    getName,
    setName,
    removeName,
    getAllNames,
    exportToCSV,
    importFromCSV,
    downloadCSV,
  };

  return <NamesContext.Provider value={value}>{children}</NamesContext.Provider>;
}

export function useNames(): UseNamesReturn {
  const ctx = useContext(NamesContext);
  if (!ctx) throw new Error("useNames must be used within NamesProvider");
  return ctx;
}
