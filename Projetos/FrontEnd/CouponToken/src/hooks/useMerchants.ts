import { useEffect, useState } from "react";
import type { BrowserProvider } from "ethers";
import { getContract } from "../config/contract";
import { useRefresh } from "../context/RefreshContext";

export function useMerchants(provider: BrowserProvider | null) {
  const { refreshTrigger } = useRefresh();
  const [merchants, setMerchants] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!provider) {
      setMerchants([]);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    const contract = getContract(provider);
    Promise.all([
      contract.queryFilter("MerchantAdded", 0, "latest"),
      contract.queryFilter("MerchantRemoved", 0, "latest"),
    ])
      .then(([added, removed]) => {
        if (cancelled) return;
        type Evt = { merchant: string; blockNumber: number; type: "add" | "remove" };
        const all: Evt[] = [
          ...added.map((e) => {
            const ev = e as { args: unknown[]; blockNumber: number };
            return {
              merchant: (ev.args ?? [])[0] as string,
              blockNumber: ev.blockNumber,
              type: "add" as const,
            };
          }),
          ...removed.map((e) => {
            const ev = e as { args: unknown[]; blockNumber: number };
            return {
              merchant: (ev.args ?? [])[0] as string,
              blockNumber: ev.blockNumber,
              type: "remove" as const,
            };
          }),
        ];
        all.sort((a, b) => a.blockNumber - b.blockNumber);
        const status = new Map<string, boolean>();
        for (const e of all) status.set(e.merchant, e.type === "add");
        setMerchants([...status.entries()].filter(([, v]) => v).map(([k]) => k));
      })
      .catch(() => {
        if (!cancelled) setMerchants([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [provider, refreshTrigger]);

  return { merchants, isLoading };
}
