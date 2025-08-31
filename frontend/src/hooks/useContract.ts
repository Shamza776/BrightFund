// src/hooks/useContract.ts
import { useState, useEffect, useCallback } from 'react';
import type { ContractState, TransactionState } from '../types';
import { ContractService } from '../utils/contract';

export const useContract = (isConnected: boolean) => {
  const [contractState, setContractState] = useState<ContractState>({
    balance: '0',
    owner: null,
    isLoading: false,
    error: null,
  });

  const [transactionState, setTransactionState] = useState<TransactionState>({
    isLoading: false,
    hash: null,
    error: null,
  });

  const contractService = ContractService.getInstance();

  const loadContractData = useCallback(async () => {
    if (!isConnected) {
      // Reset state when not connected instead of returning early
      setContractState({
        balance: '0',
        owner: null,
        isLoading: false,
        error: null,
      });
      return;
    }

    setContractState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const [balance, owner] = await Promise.all([
        contractService.getBalance(),
        contractService.getOwner(),
      ]);

      setContractState({
        balance,
        owner,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      setContractState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to load contract data',
      }));
    }
  }, [isConnected, contractService]);

  const donate = async (amount: string): Promise<boolean> => {
    if (!isConnected) return false;
    
    setTransactionState({ isLoading: true, hash: null, error: null });

    try {
      const tx = await contractService.donate(amount);
      setTransactionState(prev => ({ ...prev, hash: tx.hash }));

      // Wait for transaction confirmation
      await tx.wait();
      
      // Refresh contract data
      await loadContractData();
      
      setTransactionState({ isLoading: false, hash: tx.hash, error: null });
      return true;
    } catch (err: any) {
      setTransactionState({
        isLoading: false,
        hash: null,
        error: err.message || 'Donation failed',
      });
      return false;
    }
  };

  const withdraw = async (amount: string): Promise<boolean> => {
    if (!isConnected) return false;
    
    setTransactionState({ isLoading: true, hash: null, error: null });

    try {
      const tx = await contractService.withdraw(amount);
      setTransactionState(prev => ({ ...prev, hash: tx.hash }));

      // Wait for transaction confirmation
      await tx.wait();
      
      // Refresh contract data
      await loadContractData();
      
      setTransactionState({ isLoading: false, hash: tx.hash, error: null });
      return true;
    } catch (err: any) {
      setTransactionState({
        isLoading: false,
        hash: null,
        error: err.message || 'Withdrawal failed',
      });
      return false;
    }
  };

  const clearTransactionState = useCallback(() => {
    setTransactionState({ isLoading: false, hash: null, error: null });
  }, []);

  useEffect(() => {
    loadContractData();
  }, [loadContractData]); // This should trigger when isConnected changes due to the dependency

  return {
    contractState,
    transactionState,
    donate,
    withdraw,
    refreshData: loadContractData,
    clearTransactionState,
  };
};