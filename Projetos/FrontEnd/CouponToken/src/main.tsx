import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { WalletProvider } from "./context/WalletContext";
import { RefreshProvider } from "./context/RefreshContext";
import { NamesProvider } from "./hooks/useNames";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WalletProvider>
      <RefreshProvider>
        <NamesProvider>
          <App />
        </NamesProvider>
      </RefreshProvider>
    </WalletProvider>
  </StrictMode>
);
