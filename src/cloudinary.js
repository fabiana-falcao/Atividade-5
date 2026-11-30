import axios from 'axios';

// Remove espaços, quebras de linha e aspas que possam vir do .env
const limpar = (v) => (v || '').replace(/["'\r\n]/g, '').trim();

const CLOUD = limpar(process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME);
const KEY = limpar(process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY);
const SECRET = limpar(process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET);
const FOLDER = limpar(process.env.EXPO_PUBLIC_CLOUDINARY_FOLDER) || 'Galeria';

// Base64 feito à mão (não depende de btoa/unescape do aparelho)
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function paraBase64(texto) {
  let saida = '';
  for (let i = 0; i < texto.length; i += 3) {
    const a = texto.charCodeAt(i);
    const b = texto.charCodeAt(i + 1);
    const c = texto.charCodeAt(i + 2);
    const n = (a << 16) | ((isNaN(b) ? 0 : b) << 8) | (isNaN(c) ? 0 : c);
    saida += CHARS[(n >> 18) & 63];
    saida += CHARS[(n >> 12) & 63];
    saida += isNaN(b) ? '=' : CHARS[(n >> 6) & 63];
    saida += isNaN(c) ? '=' : CHARS[n & 63];
  }
  return saida;
}

const api = axios.create({
  baseURL: 'https://api.cloudinary.com/v1_1/' + CLOUD,
  adapter: 'xhr',
  headers: {
    Authorization: 'Basic ' + paraBase64(KEY + ':' + SECRET),
  },
});

function descreverErro(e) {
  const msg =
    (e.response && e.response.data && e.response.data.error && e.response.data.error.message) ||
    e.message ||
    'erro';
  const status = e.response && e.response.status ? ' (HTTP ' + e.response.status + ')' : '';
  return msg + status;
}

// Resume o que o servidor devolveu, sem dados sensíveis
function cru(resp) {
  let texto = '';
  try {
    texto = typeof resp.data === 'string' ? resp.data : JSON.stringify(resp.data);
  } catch (e) {
    texto = '(não foi possível ler)';
  }
  return 'HTTP ' + resp.status + ' | tipo=' + typeof resp.data + ' | ' + String(texto).slice(0, 220);
}

function converter(lista) {
  return (lista || [])
    .filter((r) => !r.resource_type || r.resource_type === 'image')
    .map((r) => ({
      publicId: r.public_id,
      nome: r.display_name || r.public_id.split('/').pop(),
      url: r.secure_url,
    }));
}

// Três formas de buscar as imagens da pasta; usa a primeira que devolver algo.
const estrategias = [
  {
    nome: 'por_pasta',
    buscar: async () => {
      const resp = await api.get('/resources/by_asset_folder', {
        params: { asset_folder: FOLDER, max_results: 100 },
      });
      return resp.data.resources;
    },
  },
  {
    nome: 'search_asset_folder',
    buscar: async () => {
      const resp = await api.post('/resources/search', {
        expression: 'asset_folder="' + FOLDER + '"',
        max_results: 100,
      });
      return resp.data.resources;
    },
  },
  {
    nome: 'search_folder',
    buscar: async () => {
      const resp = await api.post('/resources/search', {
        expression: 'folder="' + FOLDER + '"',
        max_results: 100,
      });
      return resp.data.resources;
    },
  },
];

// Mostra o que o Cloudinary realmente devolve
async function diagnosticar(relatorio) {
  try {
    const resp = await api.get('/resources/image', { params: { max_results: 5 } });
    relatorio.push('LISTA GERAL: ' + cru(resp));
  } catch (e) {
    relatorio.push('LISTA GERAL: ' + descreverErro(e));
  }
  try {
    const resp = await api.get('/folders');
    relatorio.push('PASTAS: ' + cru(resp));
  } catch (e) {
    relatorio.push('PASTAS: ' + descreverErro(e));
  }
}

// Lista as imagens da pasta
export async function listarImagens() {
  const relatorio = ['pasta procurada: "' + FOLDER + '" | nuvem: ' + CLOUD];
  let ultimoErro = null;
  let algumaRespondeu = false;

  for (const est of estrategias) {
    try {
      const imagens = converter(await est.buscar());
      algumaRespondeu = true;
      relatorio.push(est.nome + ': ' + imagens.length);
      if (imagens.length > 0) return imagens;
    } catch (e) {
      ultimoErro = e;
      relatorio.push(est.nome + ': ' + descreverErro(e));
    }
  }

  if (!algumaRespondeu && ultimoErro) throw ultimoErro;

  await diagnosticar(relatorio);
  const erro = new Error('Nenhuma imagem. ' + relatorio.join(' || '));
  erro.stack = '';
  throw erro;
}

// Exclui uma imagem pelo public_id
export async function excluirImagem(publicId) {
  await api.delete('/resources/image/upload', {
    params: { public_ids: publicId },
  });
}