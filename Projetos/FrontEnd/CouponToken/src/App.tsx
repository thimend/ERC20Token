import { useWallet } from "./context/WalletContext";
import { WalletConnectButton } from "./components/ConnectButton";
import { LandingPage } from "./components/LandingPage";
import { Balance } from "./components/Balance";
import { RedeemForm } from "./components/RedeemForm";
import { AdminPanel } from "./components/AdminPanel";
import { AuditLog } from "./components/AuditLog";
import { JourneyPanel } from "./components/JourneyPanel";

function App() {
  const { address } = useWallet();

  if (!address) {
    return <LandingPage />;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Cupom Desconto</h1>
        <WalletConnectButton />
      </header>
      <main className="main">
        <JourneyPanel />
        <Balance />
        <RedeemForm />
        <AdminPanel />
        <AuditLog />
      </main>
    </div>
  );
}

export default App;
