import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import CreateCampaignPage from "./pages/CreateCampaignPage";
import CampaignDetailsPage from "./pages/CampaignDetailsPage";
import DonorDashboardPage from "./pages/DonorDashboardPage";
import AdminPanelPage from "./pages/AdminPanelPage";
import { connectWallet, getAdminAddress, getCurrentWallet } from "./services/blockchain";

function App() {
  const [wallet, setWallet] = useState("");
  const [adminAddress, setAdminAddress] = useState("");
  const [lastTxHash, setLastTxHash] = useState("");
  const [error, setError] = useState("");

  const isAdmin = useMemo(
    () => wallet && adminAddress && wallet.toLowerCase() === adminAddress.toLowerCase(),
    [wallet, adminAddress]
  );

  const connect = async () => {
    try {
      const account = await connectWallet();
      setWallet(account);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to connect wallet");
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [existingWallet, admin] = await Promise.all([
          getCurrentWallet(),
          getAdminAddress()
        ]);

        if (existingWallet) {
          setWallet(existingWallet);
        }

        setAdminAddress(admin);
      } catch {
        // Avoid interrupting first render before MetaMask is available.
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (!window.ethereum) return undefined;

    const handleAccountsChanged = (accounts) => {
      setWallet(accounts[0] || "");
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
    };
  }, []);

  return (
    <div className="app-shell">
      <Navbar
        wallet={wallet}
        isAdmin={isAdmin}
        onConnect={connect}
      />
      <main className="main-content">
        {error ? <div className="alert error-alert">{error}</div> : null}
        {lastTxHash ? (
          <div className="alert success-alert">
            Last transaction hash: {lastTxHash}
          </div>
        ) : null}

        <Routes>
          <Route path="/" element={<HomePage wallet={wallet} />} />
          <Route
            path="/create"
            element={<CreateCampaignPage wallet={wallet} onTransaction={setLastTxHash} />}
          />
          <Route
            path="/campaign/:id"
            element={<CampaignDetailsPage wallet={wallet} onTransaction={setLastTxHash} />}
          />
          <Route path="/donor" element={<DonorDashboardPage wallet={wallet} />} />
          <Route
            path="/admin"
            element={
              isAdmin ? (
                <AdminPanelPage wallet={wallet} onTransaction={setLastTxHash} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
