// This file is the interface to the Turnkey Embedded Wallet SDK.
// It is a client-side library, so it can be used in client components.
"use client";

import { TurnkeyClient } from "@turnkey/http";
import { WebauthnStamper } from "@turnkey/webauthn-stamper";
import {
  getAccount,
  createAccount,
  getAccounts,
  signTransaction,
} from "@turnkey/viem";
import { http, createPublicClient, parseEther, formatEther } from "viem";
import { stacks } from "viem/chains";
import {
  AnchorMode,
  broadcastTransaction,
  makeSTXTokenTransfer,
} from "@stacks/transactions";

import type { User, Transaction } from "./types";
import { walletClientToSigner } from "@/lib/stacks-adapter";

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
let turnkeyClient: TurnkeyClient | null = null;
const getTurnkeyClient = () => {
  if (!turnkeyClient) {
    if (!TURNKEY_ORGANIZATION_ID) {
      throw new Error(
        "Missing NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID environment variable."
      );
    }

    const stamper = new WebauthnStamper({
      rpId: window.location.hostname,
    });
    turnkeyClient = new TurnkeyClient(
      {
        baseUrl: "https://api.turnkey.com",
      },
      stamper
    );
  }
  return turnkeyClient;
};

// The Viem client is used to interact with the Stacks blockchain.
const viemClient = createPublicClient({
  chain: stacks,
  transport: http(),
});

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
  const client = getTurnkeyKeyring();

  if (!TURNKEY_ORGANIZATION_ID) {
    throw new Error("Missing NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID environment variable.");
  }

  // Check if the user already exists in our mock database.
  const existingUser = Array.from(MOCK_DB.users.values()).find(u => u.username === username);
  if (existingUser) {
    throw new Error("Username already exists.");
  }


  // Create a new wallet using Turnkey.
  // This will prompt the user to create a passkey.
  const turnkeyAccount = await createAccount(client, {
    wallet: {
      name: username,
    },
    // We are creating a Stacks account.
    coin: "STX",
  });

  const newUser: User = {
    username,
    walletAddress: turnkeyAccount.address as string,
    turnkeyWalletId: turnkeyAccount.walletId,
  };

  // Save the user to our mock database and local storage.
  MOCK_DB.users.set(newUser.turnkeyWalletId, newUser);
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
  try {
    const balance = await viemClient.getBalance({
      address: walletAddress as `0x${string}`,
    });
    return parseFloat(formatEther(balance));
  } catch (e) {
    console.error(`Failed to get balance for ${walletAddress}`, e)
    return 0;
  }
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
  const client = getTurnkeyKeyring();

  if (!from.turnkeyWalletId) {
    throw new Error("Sender does not have a Turnkey wallet.");
  }

  // Get the Turnkey account for the sender.
  const turnkeyAccount = await getAccount(client, {
    walletId: from.turnkeyWalletId,
    coin: "STX",
  });

  // Create a signer from the Turnkey account.
  const signer = await walletClientToSigner(turnkeyAccount);

  // Create a STX token transfer transaction.
  const tx = await makeSTXTokenTransfer({
    recipient: to.walletAddress,
    amount: parseEther(amount.toString()),
    senderKey: signer.publicKey,
    // Automatically determine the nonce and fee.
    anchorMode: AnchorMode.Any,
  });

  // Sign the transaction with Turnkey.
  const signedTx = await signTransaction(client, {
    transaction: tx,
    account: turnkeyAccount,
  });

  // Broadcast the transaction to the Stacks network.
  const broadcastResponse = await broadcastTransaction(signedTx);
  if (typeof broadcastResponse !== "string") {
    throw new Error(
      `Failed to broadcast transaction: ${broadcastResponse.reason}`
    );
  }

  const now = new Date();

  // Create transaction objects for the sender and receiver.
  const sentTransaction: Transaction = {
    id: `tx-${Date.now()}-sent`,
    type: "sent",
    amount,
    party: to.username,
    date: now.toISOString(),
    txHash: broadcastResponse,
  };

  const receivedTransaction: Transaction = {
    id: `tx-${Date.now()}-received`,
    type: "received",
    amount,
    party: from.username,
    date: now.toISOString(),
    txHash: broadcastResponse,
  };

  // Save the transactions to our mock database.
  const fromTransactions = MOCK_DB.transactions.get(from.walletAddress) ?? [];
  MOCK_DB.transactions.set(from.walletAddress, [
    sentTransaction,
    ...fromTransactions,
  ]);

  const toTransactions = MOCK_DB.transactions.get(to.walletAddress) ?? [];
  MOCK_DB.transactions.set(to.walletAddress, [
    receivedTransaction,
    ...toTransactions,
  ]);

  return sentTransaction;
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

// This helper is not exported because it should not be used directly.
// Instead, use the functions above that wrap this functionality.
function getTurnkeyKeyring() {
  if (!TURNKEY_ORGANIZATION_ID) {
    throw new Error("NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID is not set");
  }

  const client = getTurnkeyClient();

  return {
    // This function is called by `viem` to get the user's accounts.
    async getAccounts() {
      // In this example, we are only getting the first 20 wallets.
      // In a real app, you would want to implement pagination.
      const turnkeyWallets = await getAccounts(client, {
        organizationId: TURNKEY_ORGANIZATION_ID,
        // We are only getting Stacks accounts.
        filter: {
          coin: "STX",
        },
      });

      // We need to return the addresses of the wallets.
      return turnkeyWallets.map((wallet) => wallet.address as `0x${string}`);
    },

    // This function is called by `viem` to sign a transaction.
    async signTransaction(tx: any, { account }: { account: any }) {
      return signTransaction(client, {
        transaction: tx,
        account: account,
      });
    },

    // This function is called by `viem` to sign a message.
    async signMessage({
      message,
      account,
    }: {
      message: string;
      account: any;
    }) {
      const signedMessage = await client.signMessage(
        {
          message,
          walletId: account.walletId,
          coin: "STX",
        },
        // We are using a webauthn stamper to sign the message.
        // This will prompt the user to use their passkey.
        new WebauthnStamper({
          rpId: window.location.hostname,
        })
      );

      return signedMessage.signature as `0x${string}`;
    },
  };
}
