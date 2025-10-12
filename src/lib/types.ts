export interface User {
  username: string;
  walletAddress: string;
  turnkeyWalletId?: string;
}

export interface Transaction {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  party: string; // The other user's username
  date: string;
  txHash: string;
}
