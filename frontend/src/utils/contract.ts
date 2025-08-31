// src/utils/contract.ts
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, FUND_ABI, BASE_SEPOLIA_CONFIG } from './constants';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export class ContractService {
  private static instance: ContractService;
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.Signer | null = null;
  private contract: ethers.Contract | null = null;

  private constructor() {}

  static getInstance(): ContractService {
    if (!ContractService.instance) {
      ContractService.instance = new ContractService();
    }
    return ContractService.instance;
  }

  async initialize(): Promise<boolean> {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not detected');
      }

      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      this.contract = new ethers.Contract(CONTRACT_ADDRESS, FUND_ABI, this.signer);

      return true;
    } catch (error) {
      console.error('Failed to initialize contract service:', error);
      return false;
    }
  }

  async connectWallet(): Promise<string[]> {
    if (!window.ethereum) {
      throw new Error('MetaMask not installed');
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      // Check if we're on the correct network
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      if (chainId !== BASE_SEPOLIA_CONFIG.chainId) {
        await this.switchToBaseSepolia();
      }

      await this.initialize();
      return accounts;
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('User rejected the request');
      }
      throw error;
    }
  }

  async switchToBaseSepolia(): Promise<void> {
    if (!window.ethereum) {
      throw new Error('MetaMask not detected');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BASE_SEPOLIA_CONFIG.chainId }],
      });
    } catch (switchError: any) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [BASE_SEPOLIA_CONFIG],
          });
        } catch (addError) {
          throw new Error('Failed to add Base Sepolia network');
        }
      } else {
        throw new Error('Failed to switch to Base Sepolia network');
      }
    }
  }

  async getBalance(): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    const balance = await this.provider.getBalance(CONTRACT_ADDRESS);
    return ethers.formatEther(balance);
  }

  async getOwner(): Promise<string> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    return await this.contract.owner();
  }

  async donate(amount: string): Promise<ethers.TransactionResponse> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    const value = ethers.parseEther(amount);
    return await this.contract.donate({ value });
  }

  async withdraw(amount: string): Promise<ethers.TransactionResponse> {
    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    const value = ethers.parseEther(amount);
    return await this.contract.withdraw(value);
  }

  async getCurrentAccount(): Promise<string | null> {
    if (!window.ethereum) {
      return null;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });
      return accounts.length > 0 ? accounts[0] : null;
    } catch (error) {
      console.error('Failed to get current account:', error);
      return null;
    }
  }

  getProvider(): ethers.BrowserProvider | null {
    return this.provider;
  }

  setupEventListeners(onAccountsChanged: (accounts: string[]) => void, onChainChanged: (chainId: string) => void): void {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', onAccountsChanged);
      window.ethereum.on('chainChanged', onChainChanged);
    }
  }

  removeEventListeners(): void {
    if (window.ethereum) {
      window.ethereum.removeAllListeners('accountsChanged');
      window.ethereum.removeAllListeners('chainChanged');
    }
  }
}