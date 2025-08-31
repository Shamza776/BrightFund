// src/hooks/useWallet.ts
import { useState, useEffect, useCallback } from 'react';
import type { WalletState } from '../types';
import { ContractService } from '../utils/contract';
import { NETWORK_ID } from '../utils/constants';

export const useWallet = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    account: null,
    isConnected: false,
    chainId: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProviderInitialized, setIsProviderInitialized] = useState(false);

  const contractService = ContractService.getInstance();

  const checkConnection = useCallback(async () => {
    try {
      // Check if ethereum provider exists
      if (!window.ethereum) {
        setError('Ethereum wallet not detected. Please install MetaMask.');
        setIsProviderInitialized(true);
        return;
      }

      const account = await contractService.getCurrentAccount();
      if (account) {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        setWalletState({
          account,
          isConnected: true,
          chainId: parseInt(chainId, 16),
        });
      }
    } catch (err) {
      console.error('Error checking connection:', err);
      setError('Failed to check wallet connection');
    } finally {
      setIsProviderInitialized(true);
    }
  }, [contractService]);

  const connectWallet = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if ethereum provider exists
      if (!window.ethereum) {
        throw new Error('Ethereum wallet not detected. Please install MetaMask.');
      }

      const accounts = await contractService.connectWallet();
      if (accounts.length > 0) {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        setWalletState({
          account: accounts[0],
          isConnected: true,
          chainId: parseInt(chainId, 16),
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWalletState({
      account: null,
      isConnected: false,
      chainId: null,
    });
    contractService.removeEventListeners();
  };

  useEffect(() => {
    checkConnection();

    // Only set up event listeners if provider exists
    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setWalletState(prev => ({
            ...prev,
            account: accounts[0],
            isConnected: true,
          }));
        }
      };

      const handleChainChanged = (chainId: string) => {
        const newChainId = parseInt(chainId, 16);
        setWalletState(prev => ({
          ...prev,
          chainId: newChainId,
        }));
        
        // Reload if not on correct network
        if (newChainId !== NETWORK_ID) {
          window.location.reload();
        }
      };

      contractService.setupEventListeners(handleAccountsChanged, handleChainChanged);

      return () => {
        contractService.removeEventListeners();
      };
    }
  }, [checkConnection, contractService]);

  return {
    walletState,
    connectWallet,
    disconnectWallet,
    isLoading,
    error,
    isCorrectNetwork: walletState.chainId === NETWORK_ID,
    isProviderInitialized, // Add this to the return object
  };
};