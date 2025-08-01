import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/store/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

const theme = {
  colors: {
    primary: '#0066FF',
    secondary: '#00C851',
    tertiary: '#FFB400',
    error: '#F44336',
    surface: '#FFFFFF',
    background: '#F5F5F5',
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <StatusBar style="auto" />
        <RootNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}