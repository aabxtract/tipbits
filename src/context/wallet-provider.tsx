"use client";

import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import * as turnkey from '@/lib/turnkey';
import type { User, Transaction } from '@/lib/types';

export interface WalletContextType {
  user: User | null;
  balance: number;
  transactions: Transaction[];
  loading: boolean;
  initialLoad: boolean;
  login: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  sendTip: (recipientUsername: string, amount: number) => Promise<Transaction>;
  refreshBalance: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);

  const fetchAllData = useCallback(async (currentUser: User) => {
    setLoading(true);
    const [newBalance, newTransactions] = await Promise.all([
      turnkey.getBalance(currentUser.walletAddress),
      turnkey.getTransactions(currentUser.walletAddress),
    ]);
    setBalance(newBalance);
    setTransactions(newTransactions);
    setLoading(false);
  }, []);
  
  useEffect(() => {
    const checkUser = async () => {
      try {
        const authenticatedUser = await turnkey.getAuthenticatedUser();
        if (authenticatedUser) {
          setUser(authenticatedUser);
          await fetchAllData(authenticatedUser);
        }
      } catch (e) {
        console.error("Failed to check for authenticated user", e);
      } finally {
        setInitialLoad(false);
      }
    };
    checkUser();
  }, [fetchAllData]);

  const login = async (username: string) => {
    setLoading(true);
    const newUser = await turnkey.createWallet(username);
    setUser(newUser);
    await fetchAllData(newUser);
  };

  const logout = async () => {
    await turnkey.logout();
    setUser(null);
    setBalance(0);
    setTransactions([]);
  };

  const refreshBalance = useCallback(async () => {
    if (user) {
      setLoading(true);
      const newBalance = await turnkey.getBalance(user.walletAddress);
      setBalance(newBalance);
      setLoading(false);
    }
  }, [user]);

  const refreshTransactions = useCallback(async () => {
    if (user) {
      setLoading(true);
      const newTransactions = await turnkey.getTransactions(user.walletAddress);
      setTransactions(newTransactions);
      setLoading(false);
    }
  }, [user]);

  const sendTip = async (recipientUsername: string, amount: number) => {
    if (!user) throw new Error("User not authenticated");
    setLoading(true);
    try {
      const recipient = await turnkey.findUserByUsername(recipientUsername);
      if (!recipient) throw new Error("Recipient not found");
      
      const tx = await turnkey.sendTip(user, recipient, amount);
      await Promise.all([refreshBalance(), refreshTransactions()]);
      return tx;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    balance,
    transactions,
    loading,
    initialLoad,
    login,
    logout,
    sendTip,
    refreshBalance,
    refreshTransactions,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};
