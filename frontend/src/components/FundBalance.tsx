// src/components/FundBalance.tsx
import React from 'react';
import type { ContractState } from '../types';

interface FundBalanceProps {
  contractState: ContractState;
  onRefresh: () => void;
}

export const FundBalance: React.FC<FundBalanceProps> = ({ contractState, onRefresh }) => {
  const { balance, owner, isLoading } = contractState;

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance);
    return num.toFixed(4);
  };

  return (
    <div className="fund-balance">
      <div className="balance-header">
        <h2>Fund Balance</h2>
        <button 
          onClick={onRefresh} 
          disabled={isLoading}
          className="refresh-button"
        >
          {isLoading ? '⟳' : '↻'} Refresh
        </button>
      </div>

      {/* {error ? (
        <div className="error-message">
          Error loading fund data: {error}
        </div>
      ) : ( */}
        <div className="balance-content">
          <div className="balance-display">
            <span className="balance-amount">{formatBalance(balance)}</span>
            <span className="balance-currency">ETH</span>
          </div>
          
          {owner && (
            <div className="owner-info">
              <span className="owner-label">Fund Owner:</span>
              <span className="owner-address">
                {`${owner.slice(0, 6)}...${owner.slice(-4)}`}
              </span>
            </div>
          )}

          <div className="fund-description">
            <p>Support student education by donating to BrightFund. Every contribution helps students achieve their academic goals.</p>
          </div>
        </div>
      
    </div>
  );
};