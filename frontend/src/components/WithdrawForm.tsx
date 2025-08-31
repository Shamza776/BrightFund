// src/components/WithdrawForm.tsx
import React, { useState } from 'react';
import type { TransactionState, ContractState, WalletState } from '../types';

interface WithdrawFormProps {
  onWithdraw: (amount: string) => Promise<boolean>;
  transactionState: TransactionState;
  contractState: ContractState;
  walletState: WalletState;
  isCorrectNetwork: boolean;
}

export const WithdrawForm: React.FC<WithdrawFormProps> = ({ 
  onWithdraw, 
  transactionState, 
  contractState,
  walletState 
}) => {
  const [amount, setAmount] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

//   const isOwner = walletState.account && contractState.owner && 
//     walletState.account.toLowerCase() === contractState.owner.toLowerCase();

  const availableBalance = parseFloat(contractState.balance);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);

    if (!amount || parseFloat(amount) <= 0) {
      return;
    }

    const success = await onWithdraw(amount);
    if (success) {
      setSuccessMessage(`Successfully withdrew ${amount} ETH!`);
      setAmount('');
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const handleMaxAmount = () => {
    setAmount(contractState.balance);
  };

  const isValidAmount = amount && 
    parseFloat(amount) > 0 && 
    parseFloat(amount) <= availableBalance;

  if (!walletState.isConnected) {
    return (
      <div className="withdraw-form">
        <h3>Withdraw Funds</h3>
        <div className="connection-required">
          Please connect your wallet to access withdrawal features
        </div>
      </div>
    );
  }

//   if (!isOwner) {
//     return (
//       <div className="withdraw-form">
//         <h3>Withdraw Funds</h3>
//         <div className="owner-only">
//           Only the fund owner can withdraw funds
//         </div>
//       </div>
//     );
//   }

  return (
    <div className="withdraw-form">
      <h3>Withdraw Funds</h3>
      
      <div className="available-balance">
        Available to withdraw: <strong>{contractState.balance} ETH</strong>
      </div>

      {availableBalance > 0 ? (
        <form onSubmit={handleSubmit}>
          <div className="amount-input-section">
            <label htmlFor="withdraw-amount">Withdrawal Amount (ETH)</label>
            <div className="input-with-max">
              <input
                id="withdraw-amount"
                type="number"
                step="0.001"
                min="0.001"
                max={contractState.balance}
                placeholder="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={transactionState.isLoading}
                className="amount-input"
              />
              <button
                type="button"
                onClick={handleMaxAmount}
                disabled={transactionState.isLoading}
                className="max-button"
              >
                MAX
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValidAmount || transactionState.isLoading}
            className="withdraw-button"
          >
            {transactionState.isLoading ? 'Processing...' : 'Withdraw'}
          </button>
        </form>
      ) : (
        <div className="no-balance">
          No funds available for withdrawal
        </div>
      )}

      {/* Transaction Status */}
      {transactionState.hash && (
        <div className="transaction-status">
          <div className="transaction-hash">
            <span>Transaction Hash:</span>
            <a
              href={`https://sepolia-explorer.base.org/tx/${transactionState.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hash-link"
            >
              {`${transactionState.hash.slice(0, 10)}...${transactionState.hash.slice(-8)}`}
            </a>
          </div>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="success-message">
          ✅ {successMessage}
        </div>
      )}

      {/* Error Message */}
      {transactionState.error && (
        <div className="error-message">
          ❌ {transactionState.error}
        </div>
      )}
    </div>
  );
};