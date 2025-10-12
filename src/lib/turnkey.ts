// MOCK Turnkey Embedded Wallet SDK
// This is a simulation for frontend development.

import type { User, Transaction } from './types';

const MOCK_DB = {
  users: new Map<string, User>(),
  transactions: new Map<string, Transaction[]>(),
  balances: new Map<string, number>(),
};

const USER_STORAGE_KEY = 'tipbits_user';

// --- Private Helpers ---

const getLocalStorageUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
};

const setLocalStorageUser = (user: User | null) => {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};

const generateWalletAddress = () => `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
const generateTxHash = () => `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;

// --- Public API ---

export const createWallet = async (username: string): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  if (MOCK_DB.users.has(username)) {
    throw new Error('Username already exists.');
  }

  const newUser: User = {
    username,
    walletAddress: generateWalletAddress(),
  };

  MOCK_DB.users.set(username, newUser);
  MOCK_DB.transactions.set(newUser.walletAddress, []);
  MOCK_DB.balances.set(newUser.walletAddress, 0.1); // Give some initial balance
  setLocalStorageUser(newUser);
  
  return newUser;
};

export const getAuthenticatedUser = async (): Promise<User | null> => {
  await new Promise(resolve => setTimeout(resolve, 100));
  return getLocalStorageUser();
};

export const logout = async (): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 100));
  setLocalStorageUser(null);
};

export const getBalance = async (walletAddress: string): Promise<number> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return MOCK_DB.balances.get(walletAddress) ?? 0;
};

export const findUserByUsername = async (username: string): Promise<User | null> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return MOCK_DB.users.get(username) || null;
}

export const sendTip = async (from: User, to: User, amount: number): Promise<Transaction> => {
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  const fromBalance = MOCK_DB.balances.get(from.walletAddress) ?? 0;
  if (fromBalance < amount) {
    throw new Error('Insufficient funds.');
  }

  const toBalance = MOCK_DB.balances.get(to.walletAddress) ?? 0;

  MOCK_DB.balances.set(from.walletAddress, fromBalance - amount);
  MOCK_DB.balances.set(to.walletAddress, toBalance + amount);

  const now = new Date();
  const txHash = generateTxHash();

  const sentTransaction: Transaction = {
    id: `tx-${Date.now()}-sent`,
    type: 'sent',
    amount,
    party: to.username,
    date: now.toISOString(),
    txHash,
  };

  const receivedTransaction: Transaction = {
    id: `tx-${Date.now()}-received`,
    type: 'received',
    amount,
    party: from.username,
    date: now.toISOString(),
    txHash,
  };

  const fromTransactions = MOCK_DB.transactions.get(from.walletAddress) ?? [];
  MOCK_DB.transactions.set(from.walletAddress, [sentTransaction, ...fromTransactions]);

  const toTransactions = MOCK_DB.transactions.get(to.walletAddress) ?? [];
  MOCK_DB.transactions.set(to.walletAddress, [receivedTransaction, ...toTransactions]);

  // Create a few more mock users if they don't exist
  if (MOCK_DB.users.size < 3) {
      if (!MOCK_DB.users.has('alice')) {
          const alice = { username: 'alice', walletAddress: generateWalletAddress() };
          MOCK_DB.users.set('alice', alice);
          MOCK_DB.balances.set(alice.walletAddress, 0.5);
          MOCK_DB.transactions.set(alice.walletAddress, []);
      }
      if (!MOCK_DB.users.has('bob')) {
          const bob = { username: 'bob', walletAddress: generateWalletAddress() };
          MOCK_DB.users.set('bob', bob);
          MOCK_DB.balances.set(bob.walletAddress, 0.2);
          MOCK_DB.transactions.set(bob.walletAddress, []);
      }
  }

  return sentTransaction;
};

export const getTransactions = async (walletAddress: string): Promise<Transaction[]> => {
  await new Promise(resolve => setTimeout(resolve, 600));

  const userTransactions = MOCK_DB.transactions.get(walletAddress);

  // Add mock initial transactions if empty
  if (!userTransactions || userTransactions.length === 0) {
    const mockTxs: Transaction[] = [
      { id: 'tx1', type: 'received', amount: 0.001, party: 'alice', date: new Date(Date.now() - 86400000).toISOString(), txHash: generateTxHash() },
      { id: 'tx2', type: 'sent', amount: 0.002, party: 'bob', date: new Date(Date.now() - 172800000).toISOString(), txHash: generateTxHash() }
    ];
    MOCK_DB.transactions.set(walletAddress, mockTxs);
    return mockTxs;
  }
  
  return userTransactions;
};

// Seed a default user for the tip page example
const seedUser = async () => {
  const hesedExists = await findUserByUsername('hesed');
  if (!hesedExists) {
    const user = { username: 'hesed', walletAddress: generateWalletAddress() };
    MOCK_DB.users.set('hesed', user);
    MOCK_DB.balances.set(user.walletAddress, 1.234);
    MOCK_DB.transactions.set(user.walletAddress, [
      { id: 'seed1', type: 'received', amount: 1, party: 'stacks_foundation', date: new Date(Date.now() - 86400000 * 5).toISOString(), txHash: generateTxHash() },
      { id: 'seed2', type: 'received', amount: 0.234, party: 'turnkey', date: new Date(Date.now() - 86400000 * 2).toISOString(), txHash: generateTxHash() },
    ]);
  }
};

if (typeof window !== 'undefined') {
  seedUser();
}
