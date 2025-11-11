// This file is the interface to the Turnkey Embedded Wallet SDK.
// It is a client-side library, so it can be used in client components.
"use client";

// import { TurnkeyClient } from "@turnkey/http";
// import { WebauthnStamper } from "@turnkey/webauthn-stamper";
// import { http, createPublicClient, parseEther, formatEther } from "viem";
// import { stacks } from "viem/chains";
// import {
//   AnchorMode,
//   broadcastTransaction,
//   makeSTXTokenTransfer,
// } from "@stacks/transactions";

import type { User, Transaction } from "./types";
// import { walletClientToSigner } from "@/lib/stacks-adapter";

// Load environment variables
const TURNKEY_ORGANIZATION_ID = process.env.NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID;

// Mock database to store user and transaction data.
// In a real app, you would use a database like Firestore or Supabase.
const MOCK_DB = {
  users: new Map<string, User>(),
  transactions: new Map<string, Transaction[]>(),
};

// --- Turnkey and Viem Clients ---

// The Turnkey client is the main entrypoint to the Turnkey API.
let turnkeyClient: any | null = null;
const getTurnkeyClient = () => {
  if (!turnkeyClient) {
    if (!TURNKEY_ORGANIZATION_ID) {
      throw new Error(
        "Missing NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID environment variable."
      );
    }

    // const stamper = new WebauthnStamper({
    //   rpId: window.location.hostname,
    // });
    // turnkeyClient = new TurnkeyClient(
    //   {
    //     baseUrl: "https://api.turnkey.com",
    //   },
    //   stamper
    // );
  }
  return turnkeyClient;
};

// The Viem client is used to interact with the Stacks blockchain.
// const viemClient = createPublicClient({
//   chain: stacks,
//   transport: http(),
// });

const USER_STORAGE_KEY = "tipbits_user";

// --- Private Helpers ---

const getLocalStorageUser = (): User | null => {
  if (typeof window === "undefined") return null;
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
};

const setLocalStorageUser = (user: User | null) => {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};

const generateTxHash = () => `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;

// --- Public API ---

/**
 * Creates a new wallet for a user.
 * This function will prompt the user to create a passkey.
 * @param username The username of the user.
 * @returns The newly created user.
 */
export const createWallet = async (username: string): Promise<User> => {
  // Mock implementation
  const newUser: User = {
      username,
      walletAddress: "SP" + [...Array(38)].map(() => "123456789ABCDEFGHJKMNPQRSTVWXYZ".charAt(Math.floor(Math.random()*31))).join(''),
      turnkeyWalletId: `tk-wallet-${Date.now()}`
  }
  MOCK_DB.users.set(newUser.turnkeyWalletId!, newUser);
  MOCK_DB.transactions.set(newUser.walletAddress, []);
  setLocalStorageUser(newUser);
  return newUser;
};

/**
 * Gets the currently authenticated user from local storage.
 * @returns The authenticated user, or null if no user is authenticated.
 */
export const getAuthenticatedUser = async (): Promise<User | null> => {
  return getLocalStorageUser();
};

/**
 * Logs the user out by clearing local storage.
 */
export const logout = async (): Promise<void> => {
  setLocalStorageUser(null);
};

/**
 * Gets the balance of a user's wallet.
 * @param walletAddress The address of the wallet to get the balance of.
 * @returns The balance of the wallet in sBTC.
 */
export const getBalance = async (walletAddress: string): Promise<number> => {
  // try {
  //   const balance = await viemClient.getBalance({
  //     address: walletAddress as `0x${string}`,
  //   });
  //   return parseFloat(formatEther(balance));
  // } catch (e) {
  //   console.error(`Failed to get balance for ${walletAddress}`, e)
    return Math.random() * 0.01; // Mock balance
  // }
};

/**
 * Finds a user by their username.
 * @param username The username to find.
 * @returns The user, or null if the user is not found.
 */
export const findUserByUsername = async (
  username: string
): Promise<User | null> => {
    for (let user of MOCK_DB.users.values()){
        if (user.username === username){
            return user
        }
    }
    return null;
};

/**
 * Sends a tip from one user to another.
 * @param from The user sending the tip.
 * @param to The user receiving the tip.
 * @param amount The amount of the tip in sBTC.
 * @returns The transaction object.
 */
export const sendTip = async (
  from: User,
  to: User,
  amount: number
): Promise<Transaction> => {
  const tx: Transaction = {
    id: `tx-${Date.now()}`,
    type: 'sent',
    amount: amount,
    party: to.username,
    date: new Date().toISOString(),
    txHash: generateTxHash(),
  }
  const receivedTx: Transaction = { ...tx, type: 'received', party: from.username, id: `tx-received-${Date.now()}`};
  
  const fromTxs = MOCK_DB.transactions.get(from.walletAddress) || [];
  MOCK_DB.transactions.set(from.walletAddress, [tx, ...fromTxs]);

  const toTxs = MOCK_DB.transactions.get(to.walletAddress) || [];
  MOCK_DB.transactions.set(to.walletAddress, [receivedTx, ...toTxs]);
  
  return tx;
};

/**
 * Gets the transaction history for a user.
 * @param walletAddress The address of the wallet to get the transactions for.
 * @returns The list of transactions.
 */
export const getTransactions = async (
  walletAddress: string
): Promise<Transaction[]> => {
  return MOCK_DB.transactions.get(walletAddress) ?? [];
};

// --- Seeding ---
const seedUser = async () => {
  if (Array.from(MOCK_DB.users.values()).find(u => u.username === 'satoshi')) return;

  const user = {
    username: "satoshi",
    walletAddress: "SP2J6V9J4V6ZJ8V9J4V6ZJ8V9J4V6ZJ8V9J4V6ZJ",
    turnkeyWalletId: "00000000-0000-0000-0000-000000000000",
  };
  MOCK_DB.users.set(user.turnkeyWalletId, user);
  MOCK_DB.transactions.set(user.walletAddress, [
    {
      id: "seed1",
      type: "received",
      amount: 1,
      party: "stacks_foundation",
      date: new Date(Date.now() - 86400000 * 5).toISOString(),
      txHash: generateTxHash(),
    },
    {
      id: "seed2",
      type: "received",
      amount: 0.234,
      party: "turnkey",
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
      txHash: generateTxHash(),
    },
  ]);
};

seedUser();
