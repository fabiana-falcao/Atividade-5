import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth';
import { auth, flags } from '../firebase';

export default function RegisterScreen({ voltarLogin }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function cadastrar() {
    setErro('');
    if (!nome.trim() || !email.trim() || !senha || !confirmar) {
      setErro('Preencha todos os campos.');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (senha !== confirmar) {
      setErro('A senha e a confirmação não são iguais.');
      return;
    }

    setLoading(true);
    flags.cadastrando = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), senha);
      await updateProfile(cred.user, { displayName: nome.trim() });
      await signOut(auth); // volta para o login após cadastrar
      flags.cadastrando = false;
      Alert.alert('Sucesso', 'Conta criada com sucesso! Faça login para continuar.', [
        { text: 'OK', onPress: voltarLogin },
      ]);
    } catch (e) {
      flags.cadastrando = false;
      const msgs = {
        'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
        'auth/invalid-email': 'E-mail inválido.',
        'auth/weak-password': 'Senha muito fraca.',
      };
      setErro(msgs[e.code] || 'Não foi possível criar a conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <View style={s.logo}><Text style={{ fontSize: 30 }}>🖼️</Text></View>
          <Text style={s.titulo}>Criar nova conta</Text>
          <Text style={s.sub}>Preencha os dados para se cadastrar.</Text>

          <TextInput style={s.input} placeholder="Nome completo" value={nome} onChangeText={setNome} />
          <TextInput style={s.input} placeholder="E-mail" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <TextInput style={s.input} placeholder="Senha" secureTextEntry value={senha} onChangeText={setSenha} />
          <TextInput style={s.input} placeholder="Confirmar senha" secureTextEntry value={confirmar} onChangeText={setConfirmar} />

          {!!erro && <Text style={s.erro}>{erro}</Text>}

          <TouchableOpacity style={s.botao} onPress={cadastrar} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.botaoTxt}>Cadastrar</Text>}
          </TouchableOpacity>

          <Text style={s.ou}>Já tem uma conta?</Text>
          <TouchableOpacity onPress={voltarLogin}>
            <Text style={s.link}>Fazer login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#1565F5', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, alignItems: 'stretch' },
  logo: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#1565F5', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 10 },
  titulo: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  sub: { color: '#666', textAlign: 'center', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#E3E6EC', backgroundColor: '#F7F8FA', borderRadius: 10, padding: 12, marginBottom: 12 },
  erro: { color: '#D93025', marginBottom: 10 },
  botao: { backgroundColor: '#1565F5', borderRadius: 10, padding: 14, alignItems: 'center' },
  botaoTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  ou: { textAlign: 'center', color: '#666', marginTop: 14, marginBottom: 6 },
  link: { textAlign: 'center', color: '#1565F5', fontWeight: '700' },
});
