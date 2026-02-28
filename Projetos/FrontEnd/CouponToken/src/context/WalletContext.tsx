import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { BrowserProvider, type JsonRpcSigner } from "ethers";
import { CHAIN_ID, getContract } from "../config/contract";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      providers?: Array<{ isMetaMask?: boolean; request: (args: { method: string; params?: unknown[] }) => Promise<unknown>; on: (event: string, handler: (...args: unknown[]) => void) => void }>;
      isMetaMask?: boolean;
    };
  }
}

function getProviderForConnect(): Window["ethereum"] {
  const eth = window.ethereum;
  if (!eth) return undefined;
  if (eth.providers?.length) {
    const metamask = eth.providers.find((p) => p.isMetaMask);
    return metamask ?? eth.providers[0];
  }
  return eth;
}

export function getNetworkName(chainId: number | null): string {
  if (chainId === null) return "—";
  if (chainId === 11155111) return "Sepolia";
  if (chainId === 1) return "Ethereum Mainnet";
  return `Rede ${chainId}`;
}

interface WalletState {
  address: string | null;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  chainId: number | null;
  isConnecting: boolean;
  error: string | null;
  isOwner: boolean | null;
}

interface WalletContextValue extends WalletState {
  connect: () => Promise<void>;
  connectAsOwner: () => Promise<void>;
  connectAsUser: () => Promise<void>;
  disconnect: () => void;
  clearError: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);

  const disconnect = useCallback(() => {
    setAddress(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setError(null);
    setIsOwner(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const doConnect = useCallback(async (validateAsOwner: boolean) => {
    const providerSource = getProviderForConnect();
    if (!providerSource) {
      setError("MetaMask ou outra carteira não encontrada. Instale uma extensão de carteira.");
      return;
    }
    setIsConnecting(true);
    setError(null);
    setIsOwner(null);
    try {
      const prov = new BrowserProvider(providerSource);
      const accounts = (await providerSource.request({
        method: "eth_requestAccounts",
        params: [],
      })) as string[];
      if (!accounts.length) {
        setError("Nenhuma conta conectada.");
        return;
      }
      const sign = await prov.getSigner();
      const network = await prov.getNetwork();
      let netChainId = Number(network.chainId);
      if (netChainId !== CHAIN_ID) {
        try {
          await providerSource.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: `0x${CHAIN_ID.toString(16)}` }],
          });
          netChainId = CHAIN_ID;
        } catch {
          setError(`Troque para a rede Sepolia (Chain ID ${CHAIN_ID}) no MetaMask.`);
          return;
        }
      }
      const contract = getContract(prov);
      const ownerAddr = await contract.owner();
      const ownerMatch = accounts[0].toLowerCase() === (ownerAddr as string).toLowerCase();
      if (validateAsOwner && !ownerMatch) {
        const ownerStr = (ownerAddr as string).toLowerCase();
        const yourAddr = accounts[0].toLowerCase();
        setError(
          `Esta carteira não é o owner/emissor do contrato. Sua carteira: ${yourAddr}. Owner do contrato: ${ownerStr}. Troque a conta no MetaMask ou use 'Conectar como Usuário'.`
        );
        return;
      }
      setAddress(accounts[0]);
      setProvider(prov);
      setSigner(sign);
      setChainId(netChainId);
      setIsOwner(ownerMatch);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao conectar";
      setError(msg);
      disconnect();
    } finally {
      setIsConnecting(false);
    }
  }, [disconnect]);

  const connect = useCallback(() => doConnect(false), [doConnect]);
  const connectAsOwner = useCallback(() => doConnect(true), [doConnect]);
  const connectAsUser = useCallback(() => doConnect(false), [doConnect]);

  useEffect(() => {
    const providerSource = getProviderForConnect();
    if (!providerSource) return;
    const handleAccountsChanged = (accounts: unknown) => {
      const accs = accounts as string[];
      if (!accs.length) disconnect();
    };
    const handleChainChanged = () => {
      window.location.reload();
    };
    providerSource.on("accountsChanged", handleAccountsChanged);
    providerSource.on("chainChanged", handleChainChanged);
    return () => {
      providerSource.on("accountsChanged", () => {});
      providerSource.on("chainChanged", () => {});
    };
  }, [disconnect]);

  const value: WalletContextValue = {
    address,
    provider,
    signer,
    chainId,
    isConnecting,
    error,
    isOwner,
    connect,
    connectAsOwner,
    connectAsUser,
    disconnect,
    clearError,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
