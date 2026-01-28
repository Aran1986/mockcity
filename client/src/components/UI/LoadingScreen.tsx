import React from 'react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="loading-screen">
      <div className="loading-spinner"></div>
      <div className="loading-text">Loading Mock City...</div>
    </div>
  );
};

export default LoadingScreen;

// Location: client/src/components/UI/LoadingScreen.tsx
