// src/App.tsx
import React, { useEffect } from 'react';
import { WalletConnection } from './components/WalletConnection';
import { FundBalance } from './components/FundBalance';
import { DonationForm } from './components/DonationForm';
import { WithdrawForm } from './components/WithdrawForm';
import { useWallet } from './hooks/useWallet';
import { useContract } from './hooks/useContract';
import './styles/App.css';

const App: React.FC = () => {
  const { walletState, isCorrectNetwork } = useWallet();
  const { 
    contractState, 
    transactionState, 
    donate, 
    withdraw, 
    refreshData,
    clearTransactionState 
  } = useContract(walletState.isConnected && isCorrectNetwork);

  // Clear transaction state when switching between forms
  useEffect(() => {
    clearTransactionState();
  }, [clearTransactionState]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="logo">💡</span>
            BrightFund
          </h1>
          <p className="app-subtitle">Empowering Student Education Through Community Support</p>
          <WalletConnection />
        </div>
      </header>

      <main className="app-main">
        <div className="main-content">
          {/* Fund Overview Section */}
          <section className="fund-overview">
            <FundBalance 
              contractState={contractState} 
              onRefresh={refreshData}
            />
          </section>

          {/* Actions Section - Removed wallet connection condition */}
          <section className="actions-section">
            <div className="actions-grid">
              <div className="action-card">
                <DonationForm
                  onDonate={donate}
                  transactionState={transactionState}
                  isConnected={walletState.isConnected}
                  isCorrectNetwork={isCorrectNetwork}
                />
              </div>

              <div className="action-card">
                <WithdrawForm
                  onWithdraw={withdraw}
                  transactionState={transactionState}
                  contractState={contractState}
                  walletState={walletState}
                  isCorrectNetwork={isCorrectNetwork}
                />
              </div>
            </div>
          </section>

          {/* Information Section */}
          <section className="info-section">
            <div className="info-card">
              <h3>About BrightFund</h3>
              <p>
                BrightFund is a decentralized micro-grant platform designed to support students 
                in their educational journey. Built on the Base Sepolia network, our platform 
                ensures transparency and security for all donations.
              </p>
              
              <div className="features">
                <div className="feature">
                  <span className="feature-icon">🔒</span>
                  <span>Secure smart contract-based donations</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">🌐</span>
                  <span>Decentralized and transparent</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">⚡</span>
                  <span>Fast transactions on Base network</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">🎓</span>
                  <span>Supporting student education</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <p>&copy; 2025 BrightFund. Built on Base Sepolia Network.</p>
          <div className="footer-links">
            <a 
              href="https://sepolia-explorer.base.org" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              Block Explorer
            </a>
            <a 
              href="https://base.org" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              Base Network
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;