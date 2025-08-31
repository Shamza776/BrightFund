// src/components/DonationForm.tsx
import React, { useState } from 'react';
import type { TransactionState } from '../types';

interface DonationFormProps {
  onDonate: (amount: string) => Promise<boolean>;
  transactionState: TransactionState;
  isConnected: boolean;
  isCorrectNetwork: boolean;
}

export const DonationForm: React.FC<DonationFormProps> = ({ 
  onDonate, 
  transactionState, 
  isConnected,
  isCorrectNetwork
}) => {
  const [amount, setAmount] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const predefinedAmounts = ['0.001', '0.01', '0.1', '1'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);

    if (!amount || parseFloat(amount) <= 0) {
      return;
    }

    // Only proceed if wallet is connected and on correct network
    if (isConnected && isCorrectNetwork) {
      const success = await onDonate(amount);
      if (success) {
        setSuccessMessage(`Successfully donated ${amount} ETH!`);
        setAmount('');
        // Clear success message after 5 seconds
        setTimeout(() => setSuccessMessage(null), 5000);
      }
    }
  };

  const handlePredefinedAmount = (predefinedAmount: string) => {
    setAmount(predefinedAmount);
  };

  const isValidAmount = amount && parseFloat(amount) > 0;
  const canDonate = isConnected && isCorrectNetwork && isValidAmount;

  return (
    <div className="donation-form">
      <h3>Make a Donation</h3>
      
      {/* Connection status messages */}
      {!isConnected ? (
        <div className="connection-required warning-message">
          <i className="fas fa-wallet"></i> Please connect your wallet to make a donation
        </div>
      ) : !isCorrectNetwork ? (
        <div className="network-warning warning-message">
          <i className="fas fa-exclamation-triangle"></i> Please switch to Base Sepolia network to make a donation
        </div>
      ) : (
        <p className="donation-description">Your contribution helps students achieve their academic goals</p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="amount-input-section">
          <label htmlFor="amount">Donation Amount (ETH)</label>
          <input
            id="amount"
            type="number"
            step="0.001"
            min="0.001"
            placeholder="0.001"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={!isConnected || !isCorrectNetwork || transactionState.isLoading}
            className="amount-input"
          />
        </div>

        <div className="predefined-amounts">
          <span className="predefined-label">Quick amounts:</span>
          <div className="amount-buttons">
            {predefinedAmounts.map((preAmount) => (
              <button
                key={preAmount}
                type="button"
                onClick={() => handlePredefinedAmount(preAmount)}
                disabled={!isConnected || !isCorrectNetwork || transactionState.isLoading}
                className="amount-button"
              >
                {preAmount} ETH
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!canDonate || transactionState.isLoading}
          className="donate-button"
        >
          {transactionState.isLoading ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> Processing...
            </>
          ) : (
            <>
              <i className="fas fa-donate"></i> Donate
            </>
          )}
        </button>
      </form>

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
              <i className="fas fa-external-link-alt"></i>
            </a>
          </div>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="success-message">
          <i className="fas fa-check-circle"></i> {successMessage}
        </div>
      )}

      {/* Error Message */}
      {transactionState.error && (
        <div className="error-message">
          <i className="fas fa-exclamation-circle"></i> {transactionState.error}
        </div>
      )}
    </div>
  );
};