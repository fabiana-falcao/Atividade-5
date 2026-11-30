import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, Image, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { listarImagens, excluirImagem } from '../cloudinary';

export default function GalleryScreen({ user }) {
  const [imagens, setImagens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

    const carregar = useCallback(async () => {
    setErro('');
    try {
      setImagens(await listarImagens());
    } catch (e) {
      const detalhe =
        e.response?.data?.error?.message || e.message || 'erro desconhecido';
      const status = e.response?.status ? ` (HTTP ${e.response.status})` : '';
      setErro(`Falha ao carregar: ${detalhe}${status}`);
    } finally {
      setLoading(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  function confirmarExclusao(img) {
    Alert.alert('Excluir imagem', `Deseja realmente excluir "${img.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try {
            await excluirImagem(img.publicId);
            setImagens((atual) => atual.filter((i) => i.publicId !== img.publicId));
            carregar(); // atualiza a listagem
          } catch (e) {
            Alert.alert('Erro', 'Não foi possível excluir a imagem.');
          }
        },
      },
    ]);
  }

  function sair() {
    signOut(auth); // App.js volta para o login
  }

  function renderItem({ item }) {
    return (
      <View style={s.item}>
        <Image source={{ uri: item.url }} style={s.img} />
        <Text style={s.nome} numberOfLines={1}>{item.nome}</Text>
        <TouchableOpacity style={s.excluir} onPress={() => confirmarExclusao(item)}>
          <Text style={s.excluirTxt}>🗑  Excluir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.hTitulo}>Minhas Imagens</Text>
          <Text style={s.hSub}>{user.displayName || user.email}</Text>
        </View>
        <TouchableOpacity onPress={sair}>
          <Text style={s.sair}>Sair ⎋</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#1565F5" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={imagens}
          keyExtractor={(i) => i.publicId}
          numColumns={2}
          renderItem={renderItem}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={{ padding: 12 }}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); carregar(); }} />}
          ListEmptyComponent={<Text style={s.vazio}>{erro || 'Nenhuma imagem encontrada.'}</Text>}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F5FA' },
  header: { backgroundColor: '#1565F5', paddingTop: 50, paddingBottom: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  hTitulo: { color: '#fff', fontSize: 18, fontWeight: '800' },
  hSub: { color: '#DCE7FF', fontSize: 12 },
  sair: { color: '#fff', fontWeight: '700' },
  item: { width: '48%', backgroundColor: '#fff', borderRadius: 10, padding: 6, marginBottom: 12 },
  img: { width: '100%', aspectRatio: 1.3, borderRadius: 8, backgroundColor: '#ddd' },
  nome: { fontWeight: '700', fontSize: 12, marginVertical: 6 },
  excluir: { backgroundColor: '#FF4545', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  excluirTxt: { color: '#fff', fontWeight: '700', fontSize: 12 },
  vazio: { textAlign: 'center', marginTop: 40, color: '#666', paddingHorizontal: 20 },
});
