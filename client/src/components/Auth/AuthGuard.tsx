import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';

interface AuthGuardProps {
  children: ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const isAuthenticated = useGameStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default AuthGuard;

// Location: client/src/components/Auth/AuthGuard.tsx
