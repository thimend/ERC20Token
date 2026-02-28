import { useWallet, getNetworkName } from "../context/WalletContext";
import { CHAIN_ID } from "../config/contract";
import { Spinner } from "./Spinner";

export function WalletConnectButton() {
  const {
    address,
    chainId,
    isConnecting,
    error,
    isOwner,
    connectAsOwner,
    connectAsUser,
    disconnect,
    clearError,
  } = useWallet();

  const isCorrectNetwork = chainId === CHAIN_ID;

  if (address) {
    return (
      <div className="connect-button-group">
        <div className="connect-info">
          <span className="connect-network" data-ok={isCorrectNetwork}>
            Rede: {getNetworkName(chainId)}
          </span>
          <span className={`connect-role connect-role-${isOwner ? "owner" : "user"}`}>
            {isOwner ? "Owner" : "Usuário"}
          </span>
          <span className="connect-address">{`${address.slice(0, 6)}...${address.slice(-4)}`}</span>
        </div>
        <button type="button" onClick={disconnect} className="connect-btn">
          Desconectar
        </button>
      </div>
    );
  }

  return (
    <div className="connect-button-group connect-buttons-split">
      {error && (
        <div className="connect-error-box">
          <p className="connect-error-text">{error}</p>
          <button type="button" onClick={clearError} className="connect-error-dismiss" aria-label="Fechar">
            ×
          </button>
        </div>
      )}
      <div className="connect-two-buttons">
        <button
          type="button"
          onClick={connectAsOwner}
          disabled={isConnecting}
          className="connect-btn connect-btn-owner"
        >
          {isConnecting ? <Spinner size="sm" label="Conectando..." /> : "Conectar como Owner"}
        </button>
        <button
          type="button"
          onClick={connectAsUser}
          disabled={isConnecting}
          className="connect-btn connect-btn-user"
        >
          {isConnecting ? <Spinner size="sm" label="Conectando..." /> : "Conectar como Usuário"}
        </button>
      </div>
    </div>
  );
}
