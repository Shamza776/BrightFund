// src/components/WalletConnection.tsx
import React from 'react';
import { useWallet } from '../hooks/useWallet';
import { NETWORK_NAME } from '../utils/constants';

export const WalletConnection: React.FC = () => {
  const { walletState, connectWallet, disconnectWallet, isLoading, error, isCorrectNetwork } = useWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="wallet-connection">
      <div className="wallet-status">
        {!walletState.isConnected ? (
          <button 
            onClick={connectWallet} 
            disabled={isLoading}
            className="connect-button"
          >
            {isLoading ? 'Connecting...' : 'Connect Wallet'}
          </button>
        ) : (
          <div className="wallet-info">
            <div className="account-info">
              <span className="account-label">Connected:</span>
              <span className="account-address">{formatAddress(walletState.account!)}</span>
            </div>
            
            {!isCorrectNetwork && (
              <div className="network-warning">
                ⚠️ Please switch to {NETWORK_NAME}
              </div>
            )}
            
            <button 
              onClick={disconnectWallet}
              className="disconnect-button"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};