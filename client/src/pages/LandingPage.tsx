import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3Modal } from '@web3modal/react';
import { useAccount } from 'wagmi';
import { useGameStore } from '../stores/gameStore';
import './LandingPage.css';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { open } = useWeb3Modal();
  const { address, isConnected } = useAccount();
  const setAuthenticated = useGameStore((state) => state.setAuthenticated);

  const handleConnect = async () => {
    if (isConnected && address) {
      setAuthenticated(true, address);
      navigate('/world');
    } else {
      await open();
    }
  };

  React.useEffect(() => {
    if (isConnected && address) {
      setAuthenticated(true, address);
    }
  }, [isConnected, address, setAuthenticated]);

  return (
    <div className="landing-page">
      <div className="landing-bg">
        <div className="stars"></div>
        <div className="gradient-overlay"></div>
      </div>

      <div className="landing-content">
        <h1 className="title">MOCK CITY</h1>
        <p className="subtitle">Enter the Metaverse</p>

        <div className="features">
          <div className="feature">
            <div className="feature-icon">🌆</div>
            <div className="feature-text">55 Unique Districts</div>
          </div>
          <div className="feature">
            <div className="feature-icon">🏗️</div>
            <div className="feature-text">Build & Own Land</div>
          </div>
          <div className="feature">
            <div className="feature-icon">🎮</div>
            <div className="feature-text">Play & Earn</div>
          </div>
        </div>

        <button className="connect-btn" onClick={handleConnect}>
          {isConnected ? 'Enter Mock City' : 'Connect Wallet'}
        </button>

        <div className="info-text">
          Connect your Web3 wallet to start exploring
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

// Location: client/src/pages/LandingPage.tsx
