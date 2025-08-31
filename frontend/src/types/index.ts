// src/types/index.ts
export interface WalletState {
  account: string | null;
  isConnected: boolean;
  chainId: number | null;
}

export interface ContractState {
  balance: string;
  owner: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface TransactionState {
  isLoading: boolean;
  hash: string | null;
  error: string | null;
}