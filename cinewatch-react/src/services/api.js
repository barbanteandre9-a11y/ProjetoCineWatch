// Camada de acesso à API (Spring Boot do André).
// AINDA NÃO ESTÁ SENDO USADA pelos componentes: o front roda com dados simulados.
// O André conecta depois, trocando as chamadas locais por estas funções.
const BASE_URL = 'http://localhost:8080/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`Erro ${res.status} em ${path}`)
  return res.status === 204 ? null : res.json()
}

// Usuários
export const criarUsuario = (nome, email, senha) =>
  request('/usuarios', { method: 'POST', body: JSON.stringify({ nome, email, senha }) })
export const buscarUsuario = (id) => request(`/usuarios/${id}`)
export const autenticarUsuario = (email, senha) =>
  request('/usuarios/login', { method: 'POST', body: JSON.stringify({ email, senha }) })

// Watchlist (status: "pendente" | "visto")
export const listarWatchlist = (usuarioId) => request(`/watchlist/usuario/${usuarioId}`)
export const adicionarFilme = (usuarioId, imdbId) =>
  request('/watchlist', { method: 'POST', body: JSON.stringify({ usuario: { id: usuarioId }, imdbId }) })
export const atualizarStatus = (id, status) =>
  request(`/watchlist/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
export const removerFilme = (id) => request(`/watchlist/${id}`, { method: 'DELETE' })
