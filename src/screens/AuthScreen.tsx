import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';

export const AuthScreen: React.FC = () => {
  const { hasRegisteredAccounts } = useAuth();
  const [screen, setScreen] = useState<'login' | 'register'>(
    hasRegisteredAccounts ? 'login' : 'register'
  );

  if (screen === 'register') {
    return <RegisterScreen onGoToLogin={() => setScreen('login')} />;
  }

  return <LoginScreen onGoToRegister={() => setScreen('register')} />;
};
