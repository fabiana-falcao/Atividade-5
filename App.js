import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, flags } from './src/firebase';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import GalleryScreen from './src/screens/GalleryScreen';

export default function App() {
  const [user, setUser] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [tela, setTela] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (flags.cadastrando) return;
      setUser(u);
      setCarregando(false);
      if (!u) setTela('login');
    });
    return unsub;
  }, []);

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1565F5" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      {user ? (
        <GalleryScreen user={user} />
      ) : tela === 'login' ? (
        <LoginScreen irParaCadastro={() => setTela('register')} />
      ) : (
        <RegisterScreen voltarLogin={() => setTela('login')} />
      )}
    </>
  );
}
