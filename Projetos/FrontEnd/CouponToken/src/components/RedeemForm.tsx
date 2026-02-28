import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useRefresh } from "../context/RefreshContext";
import { getContract } from "../config/contract";
import { useMerchants } from "../hooks/useMerchants";
import { useNames } from "../hooks/useNames";
import { Spinner } from "./Spinner";

export function RedeemForm() {
  const { address, provider, signer } = useWallet();
  const { triggerRefresh } = useRefresh();
  const { getName } = useNames();
  const [business, setBusiness] = useState("");
  const [amount, setAmount] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { merchants, isLoading: merchantsLoading } = useMerchants(provider);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business || !amount || !address || !signer) return;
    const amountNum = BigInt(amount);
    if (amountNum <= 0n) return;
    setIsPending(true);
    setError(null);
    try {
      const contract = getContract(signer);
      const tx = await contract.redeem(business, amountNum);
      await tx.wait();
      setAmount("");
      triggerRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao resgatar";
      setError(msg.slice(0, 100));
    } finally {
      setIsPending(false);
    }
  };

  if (!address) return null;

  const hasNoMerchants = !merchantsLoading && merchants.length === 0;
  const isDisabled = isPending || !business || !amount || hasNoMerchants;

  return (
    <div className="card">
      <h3>Resgatar cupom</h3>
      <form onSubmit={handleRedeem}>
        <div>
          <label htmlFor="business">Estabelecimento</label>
          <select
            id="business"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            disabled={merchantsLoading || hasNoMerchants}
          >
            <option value="">Selecione...</option>
            {merchants.map((m) => {
              const name = getName(m);
              return (
                <option key={m} value={m}>
                  {name ? `${name} (${m.slice(0, 6)}...${m.slice(-4)})` : `${m.slice(0, 6)}...${m.slice(-4)}`}
                </option>
              );
            })}
          </select>
          {hasNoMerchants && (
            <p className="redeem-empty-hint">
              Nenhum estabelecimento cadastrado. O owner do contrato precisa adicionar estabelecimentos
              no Painel Admin. Se você é o owner, role a página para baixo e use a seção &quot;Adicionar estabelecimento&quot;.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="amount">Quantidade</label>
          <input
            id="amount"
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1"
          />
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={isDisabled}>
          {isPending ? <Spinner size="sm" label="Processando..." /> : "Resgatar"}
        </button>
      </form>
    </div>
  );
}
