import { useEffect, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useRefresh } from "../context/RefreshContext";
import { getContract } from "../config/contract";
import { useNames } from "../hooks/useNames";
import { Spinner } from "./Spinner";

interface RedeemedEvent {
  redeemer: string;
  business: string;
  amount: bigint;
  blockNumber: number;
}

function truncate(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

const CUPOM_GRADIENTS = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
];

export function AuditLog() {
  const { provider } = useWallet();
  const { refreshTrigger } = useRefresh();
  const { getName } = useNames();
  const [events, setEvents] = useState<RedeemedEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!provider) {
      setEvents([]);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    const contract = getContract(provider);
    contract
      .queryFilter("Redeemed", 0, "latest")
      .then((logs) => {
        if (cancelled) return;
        const parsed = logs.map((log) => {
          const args = (log as { args: unknown[] }).args;
          return {
            redeemer: args[0] as string,
            business: args[1] as string,
            amount: args[2] as bigint,
            blockNumber: (log as { blockNumber: number }).blockNumber,
          };
        });
        parsed.sort((a, b) => b.blockNumber - a.blockNumber);
        setEvents(parsed);
      })
      .catch(() => {
        if (!cancelled) setEvents([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [provider, refreshTrigger]);

  if (isLoading) {
    return (
      <div className="card">
        <h3>Histórico de resgates</h3>
        <p className="audit-loading">
          <Spinner size="md" label="Carregando histórico..." />
        </p>
      </div>
    );
  }
  if (!events.length) return <p>Nenhum resgate registrado.</p>;

  return (
    <div className="card">
      <h3>Histórico de resgates</h3>
      <div className="cupom-cards-grid">
        {events.map((e, i) => {
          const establishmentName = getName(e.business) ?? truncate(e.business);
          const personName = getName(e.redeemer) ?? truncate(e.redeemer);
          const gradient = CUPOM_GRADIENTS[i % CUPOM_GRADIENTS.length];
          return (
            <div
              key={`${e.blockNumber}-${i}`}
              className="cupom-card"
              style={{ background: gradient }}
            >
              <span className="cupom-card-badge">CUPOM</span>
              <p className="cupom-card-establishment">{establishmentName}</p>
              <p className="cupom-card-person">{personName}</p>
              <span className="cupom-card-amount">{Number(e.amount)} un.</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
