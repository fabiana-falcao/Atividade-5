import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function LoginScreen({ irParaCadastro }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function entrar() {
    setErro('');
    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
      // O App.js detecta o login e abre a galeria
    } catch (e) {
      setErro('E-mail ou senha inválidos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.logo}><Text style={{ fontSize: 40 }}>🖼️</Text></View>
        <Text style={s.titulo}>Galeria de Imagens</Text>
        <Text style={s.sub}>Firebase + Cloudinary</Text>

        <View style={s.card}>
          <Text style={s.cardTitulo}>Entre na sua conta</Text>
          <Text style={s.cardSub}>Acesse para visualizar suas imagens no Cloudinary.</Text>

          <TextInput
            style={s.input} placeholder="E-mail" autoCapitalize="none"
            keyboardType="email-address" value={email} onChangeText={setEmail}
          />
          <View style={s.inputRow}>
            <TextInput
              style={[s.input, { flex: 1, marginBottom: 0, borderWidth: 0 }]}
              placeholder="Senha" secureTextEntry={!mostrar}
              value={senha} onChangeText={setSenha}
            />
            <TouchableOpacity onPress={() => setMostrar(!mostrar)}>
              <Text style={{ fontSize: 18 }}>{mostrar ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {!!erro && <Text style={s.erro}>{erro}</Text>}

          <TouchableOpacity style={s.botao} onPress={entrar} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.botaoTxt}>Entrar</Text>}
          </TouchableOpacity>

          <Text style={s.ou}>Não tem uma conta?</Text>
          <TouchableOpacity style={s.botaoOutline} onPress={irParaCadastro}>
            <Text style={s.botaoOutlineTxt}>Cadastrar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#EAF1FF', alignItems: 'center', justifyContent: 'center', padding: 20 },
  logo: { width: 72, height: 72, borderRadius: 16, backgroundColor: '#1565F5', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  titulo: { fontSize: 26, fontWeight: '800', color: '#111' },
  sub: { color: '#1F3A8A', marginBottom: 20, fontWeight: '600' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  cardTitulo: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  cardSub: { color: '#666', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#E3E6EC', backgroundColor: '#F7F8FA', borderRadius: 10, padding: 12, marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E3E6EC', backgroundColor: '#F7F8FA', borderRadius: 10, paddingRight: 12, marginBottom: 12 },
  erro: { color: '#D93025', marginBottom: 10 },
  botao: { backgroundColor: '#1565F5', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  botaoTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  ou: { textAlign: 'center', color: '#666', marginVertical: 12 },
  botaoOutline: { borderWidth: 1.5, borderColor: '#1565F5', borderRadius: 10, padding: 14, alignItems: 'center' },
  botaoOutlineTxt: { color: '#1565F5', fontWeight: '700', fontSize: 16 },
});
