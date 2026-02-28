import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useRefresh } from "../context/RefreshContext";
import { getContract } from "../config/contract";
import { Spinner } from "./Spinner";

export function Balance() {
  const { address, provider } = useWallet();
  const { refreshTrigger } = useRefresh();
  const [balance, setBalance] = useState<bigint | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!address || !provider) {
      setBalance(null);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    const contract = getContract(provider);
    contract
      .balanceOf(address)
      .then((b: bigint) => {
        if (!cancelled) setBalance(b);
      })
      .catch(() => {
        if (!cancelled) setBalance(0n);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [address, provider, refreshTrigger]);

  if (!address) return null;
  if (isLoading) {
    return (
      <div className="balance-card cupom-balance-card balance-loading">
        <Spinner size="lg" label="Carregando saldo..." />
      </div>
    );
  }
  const count = Number(balance ?? 0);
  return (
    <div className="balance-card cupom-balance-card">
      <span className="cupom-balance-badge">CUPOM</span>
      <h3 className="cupom-balance-title">Seus cupons</h3>
      <p className="cupom-balance-count">{count}</p>
      <p className="cupom-balance-label">{count === 1 ? "cupom disponível" : "cupons disponíveis"}</p>
    </div>
  );
}
