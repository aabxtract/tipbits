"use client";

import { useContext } from 'react';
import { WalletContext, type WalletContextType } from '@/context/wallet-provider';

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
