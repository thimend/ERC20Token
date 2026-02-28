import { useEffect, useRef, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useRefresh } from "../context/RefreshContext";
import { getContract } from "../config/contract";
import { useMerchants } from "../hooks/useMerchants";
import { useNames } from "../hooks/useNames";
import { Spinner } from "./Spinner";

export function AdminPanel() {
  const { address, provider, signer } = useWallet();
  const { triggerRefresh } = useRefresh();
  const { setName, getName, downloadCSV, importFromCSV } = useNames();
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [mintTo, setMintTo] = useState("");
  const [mintPersonName, setMintPersonName] = useState("");
  const [mintAmount, setMintAmount] = useState("");
  const [addMerchantAddr, setAddMerchantAddr] = useState("");
  const [addMerchantName, setAddMerchantName] = useState("");
  const [removeMerchantAddr, setRemoveMerchantAddr] = useState("");
  const [owner, setOwner] = useState<string | null>(null);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);

  const { merchants } = useMerchants(provider);

  useEffect(() => {
    if (!provider) return;
    const contract = getContract(provider);
    Promise.all([contract.owner(), contract.paused()])
      .then(([o, p]) => {
        setOwner(o);
        setPaused(p);
      })
      .catch(() => {});
  }, [provider]);

  const isOwner =
    address && owner && address.toLowerCase() === owner.toLowerCase();
  if (!isOwner) return null;

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintTo || !mintAmount || !signer) return;
    const amount = BigInt(mintAmount);
    if (amount <= 0n) return;
    setBusy(true);
    setWriteError(null);
    try {
      const contract = getContract(signer);
      const tx = await contract.mint(mintTo, amount);
      await tx.wait();
      if (mintPersonName.trim()) setName(mintTo, mintPersonName.trim(), "person");
      setMintTo("");
      setMintPersonName("");
      setMintAmount("");
      triggerRefresh();
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  const handleAddMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addMerchantAddr || !signer) return;
    setBusy(true);
    setWriteError(null);
    try {
      const contract = getContract(signer);
      const tx = await contract.addMerchant(addMerchantAddr);
      await tx.wait();
      if (addMerchantName.trim()) setName(addMerchantAddr, addMerchantName.trim(), "establishment");
      setAddMerchantAddr("");
      setAddMerchantName("");
      triggerRefresh();
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveMerchant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!removeMerchantAddr || !signer) return;
    setBusy(true);
    setWriteError(null);
    try {
      const contract = getContract(signer);
      const tx = await contract.removeMerchant(removeMerchantAddr);
      await tx.wait();
      setRemoveMerchantAddr("");
      triggerRefresh();
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  const handlePause = async () => {
    if (!signer) return;
    setBusy(true);
    setWriteError(null);
    try {
      const contract = getContract(signer);
      const tx = paused ? await contract.unpause() : await contract.pause();
      await tx.wait();
      setPaused(!paused);
      triggerRefresh();
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card admin">
      <h3>Administração (owner)</h3>
      {merchants.length > 0 && (
        <p className="admin-merchant-count">{merchants.length} estabelecimento(s) cadastrado(s)</p>
      )}
      <form onSubmit={handleMint}>
        <h4>Mint cupons</h4>
        <input
          placeholder="Endereço destinatário"
          value={mintTo}
          onChange={(e) => setMintTo(e.target.value)}
        />
        <input
          placeholder="Nome da Pessoa (opcional)"
          value={mintPersonName}
          onChange={(e) => setMintPersonName(e.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="Quantidade"
          value={mintAmount}
          onChange={(e) => setMintAmount(e.target.value)}
        />
        <button type="submit" disabled={busy || !mintTo || !mintAmount}>
          {busy ? <Spinner size="sm" /> : "Mint"}
        </button>
      </form>
      <form onSubmit={handleAddMerchant}>
        <h4>Adicionar estabelecimento</h4>
        <p className="admin-field-hint">
          O endereço deve ser da carteira do estabelecimento (ex: cafeteria). Use 0x + 40 caracteres hex.
        </p>
        <input
          placeholder="Endereço do estabelecimento"
          value={addMerchantAddr}
          onChange={(e) => setAddMerchantAddr(e.target.value)}
        />
        <input
          placeholder="Nome do Estabelecimento (opcional)"
          value={addMerchantName}
          onChange={(e) => setAddMerchantName(e.target.value)}
        />
        <button type="submit" disabled={busy || !addMerchantAddr}>
          {busy ? <Spinner size="sm" /> : "Adicionar"}
        </button>
      </form>
      <form onSubmit={handleRemoveMerchant}>
        <h4>Remover estabelecimento</h4>
        <select
          value={removeMerchantAddr}
          onChange={(e) => setRemoveMerchantAddr(e.target.value)}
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
        <button type="submit" disabled={busy || !removeMerchantAddr}>
          {busy ? <Spinner size="sm" /> : "Remover"}
        </button>
      </form>
      <div>
        <h4>Contrato {paused ? "pausado" : "ativo"}</h4>
        <button onClick={handlePause} disabled={busy}>
          {busy ? <Spinner size="sm" /> : (paused ? "Despausar" : "Pausar")}
        </button>
      </div>
      <div className="admin-csv">
        <h4>Nomes (CSV)</h4>
        <div className="admin-csv-buttons">
          <button type="button" onClick={downloadCSV}>
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
          >
            Importar CSV
          </button>
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv"
            className="admin-csv-input"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = () => {
                  const text = reader.result as string;
                  importFromCSV(text);
                };
                reader.readAsText(file);
              }
              e.target.value = "";
            }}
          />
        </div>
      </div>
      {writeError && <p className="error">{writeError.slice(0, 100)}</p>}
    </div>
  );
}
