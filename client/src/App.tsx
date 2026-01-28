import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { WagmiConfig, createConfig } from 'wagmi';
import { mainnet, polygon } from 'wagmi/chains';
import { Web3Modal } from '@web3modal/react';

// Components
import World from './components/World/World';
import LoadingScreen from './components/UI/LoadingScreen';
import HUD from './components/UI/HUD';
import AuthGuard from './components/Auth/AuthGuard';
import LandingPage from './pages/LandingPage';

// Stores
import { useGameStore } from './stores/gameStore';

// Web3 Configuration
const projectId = process.env.REACT_APP_WALLETCONNECT_PROJECT_ID || '';

const config = createConfig({
  autoConnect: true,
  chains: [mainnet, polygon],
  projectId,
});

const App: React.FC = () => {
  const isAuthenticated = useGameStore((state) => state.isAuthenticated);

  return (
    <WagmiConfig config={config}>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/world"
            element={
              <AuthGuard>
                <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
                  <Canvas
                    shadows
                    camera={{ position: [0, 5, 10], fov: 75 }}
                    gl={{ antialias: true, alpha: false }}
                  >
                    <Suspense fallback={null}>
                      <Physics gravity={[0, -9.81, 0]}>
                        <World />
                      </Physics>
                    </Suspense>
                  </Canvas>
                  <HUD />
                </div>
              </AuthGuard>
            }
          />
        </Routes>
      </Router>
      <Web3Modal projectId={projectId} ethereumClient={config} />
    </WagmiConfig>
  );
};

export default App;

// Location: client/src/App.tsx
