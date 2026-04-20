import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  checkOrganizationApproval,
  connectWallet,
  getAdminAddress,
  getCurrentWallet
} from "../services/blockchain";

const STORAGE_KEY = "pralaytrata.users.v1";

const ROLES = {
  DONOR: "DONOR",
  ORGANIZATION: "ORGANIZATION",
  ADMIN: "ADMIN"
};

const AuthContext = createContext(null);

const readUsers = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeUsers = (users) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
};

const normalizeAddress = (address) => String(address || "").toLowerCase();

export function AuthProvider({ children }) {
  const [wallet, setWallet] = useState("");
  const [adminAddress, setAdminAddress] = useState("");
  const [users, setUsers] = useState(readUsers);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [onChainOrgApproved, setOnChainOrgApproved] = useState(false);

  useEffect(() => {
    writeUsers(users);
  }, [users]);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const [existingWallet, admin] = await Promise.all([
          getCurrentWallet(),
          getAdminAddress()
        ]);

        setWallet(existingWallet || "");
        setAdminAddress(admin || "");
      } catch {
        // Keep first render resilient when wallet provider is unavailable.
      } finally {
        setLoading(false);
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

  const normalizedWallet = normalizeAddress(wallet);
  const normalizedAdmin = normalizeAddress(adminAddress);
  const isAdmin = Boolean(normalizedWallet) && normalizedWallet === normalizedAdmin;
  const profile = users[normalizedWallet] || null;

  useEffect(() => {
    const syncApproval = async () => {
      if (!wallet || isAdmin || profile?.role !== ROLES.ORGANIZATION) {
        setOnChainOrgApproved(false);
        return;
      }

      try {
        const approved = await checkOrganizationApproval(wallet);
        setOnChainOrgApproved(Boolean(approved));
      } catch {
        setOnChainOrgApproved(false);
      }
    };

    syncApproval();
  }, [wallet, isAdmin, profile?.role]);

  const role = isAdmin ? ROLES.ADMIN : profile?.role || "";
  const isApproved = isAdmin || role !== ROLES.ORGANIZATION
    ? true
    : Boolean(onChainOrgApproved);

  const approvalStatus = isAdmin
    ? "APPROVED"
    : role === ROLES.ORGANIZATION
      ? isApproved
        ? "APPROVED"
        : profile?.approvalStatus || "PENDING"
      : "APPROVED";

  const connect = async () => {
    try {
      setActionLoading(true);
      setError("");
      const account = await connectWallet();
      setWallet(account || "");
      return account;
    } catch (err) {
      setError(err.message || "Unable to connect wallet");
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const selectRole = (selectedRole) => {
    if (!normalizedWallet || isAdmin) return;

    if (![ROLES.DONOR, ROLES.ORGANIZATION].includes(selectedRole)) {
      throw new Error("Invalid role selected");
    }

    setUsers((current) => ({
      ...current,
      [normalizedWallet]: {
        walletAddress: wallet,
        role: selectedRole,
        isApproved: false,
        approvalStatus: selectedRole === ROLES.DONOR ? "APPROVED" : "PENDING"
      }
    }));
  };

  const refreshOrganizationApproval = async (walletAddress) => {
    if (!walletAddress) return false;

    try {
      const approved = await checkOrganizationApproval(walletAddress);
      if (normalizeAddress(walletAddress) === normalizedWallet) {
        setOnChainOrgApproved(Boolean(approved));
      }
      return Boolean(approved);
    } catch {
      return false;
    }
  };

  const approveOrganization = (walletAddress) => {
    const normalized = normalizeAddress(walletAddress);
    setUsers((current) => {
      const existing = current[normalized];
      if (!existing || existing.role !== ROLES.ORGANIZATION) return current;

      return {
        ...current,
        [normalized]: {
          ...existing,
          isApproved: true,
          approvalStatus: "APPROVED"
        }
      };
    });
  };

  const rejectOrganization = (walletAddress) => {
    const normalized = normalizeAddress(walletAddress);
    setUsers((current) => {
      const existing = current[normalized];
      if (!existing || existing.role !== ROLES.ORGANIZATION) return current;

      return {
        ...current,
        [normalized]: {
          ...existing,
          isApproved: false,
          approvalStatus: "REJECTED"
        }
      };
    });
  };

  const pendingOrganizations = useMemo(
    () =>
      Object.values(users).filter(
        (user) => user.role === ROLES.ORGANIZATION && user.approvalStatus === "PENDING"
      ),
    [users]
  );

  const value = {
    wallet,
    adminAddress,
    role,
    isAdmin,
    isApproved,
    approvalStatus,
    profile,
    pendingOrganizations,
    isAuthenticated: Boolean(wallet),
    needsRoleSelection: Boolean(wallet) && !isAdmin && !profile,
    loading,
    actionLoading,
    error,
    setError,
    connect,
    selectRole,
    refreshOrganizationApproval,
    approveOrganization,
    rejectOrganization,
    ROLES
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
