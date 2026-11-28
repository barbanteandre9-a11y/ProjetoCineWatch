// Camada de comunicação do React com o BFF

const BASE_URL =
  import.meta.env.VITE_BFF_URL || 'http://localhost:3000/api'

export async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  const text = await res.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    const error = new Error(
      data?.message || data?.error || `Erro HTTP ${res.status}`
    )

    error.status = res.status
    error.requestId = res.headers.get('X-Request-Id')

    throw error
  }

  return data
}

// Usuários

export const criarUsuario = (nome, email, senha) =>
  request('/usuarios', {
    method: 'POST',
    body: JSON.stringify({ nome, email, senha })
  })

export const buscarUsuario = (id) =>
  request(`/usuarios/${id}`)

export const autenticarUsuario = (email, senha) =>
  request('/usuarios/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha })
  })

// Watchlist

export const listarWatchlist = (usuarioId) =>
  request(`/watchlist/usuario/${usuarioId}`)

export const adicionarFilme = (usuarioId, imdbId) =>
  request('/watchlist', {
    method: 'POST',
    body: JSON.stringify({
      usuario: { id: usuarioId },
      imdbId
    })
  })

export const atualizarStatus = (id, status) =>
  request(`/watchlist/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })

export const removerFilme = (id) =>
  request(`/watchlist/${id}`, {
    method: 'DELETE'
  })

  // Comentários

export const listarComentarios = (imdbId) =>
  request(`/comentarios/filme/${imdbId}`)

export const adicionarComentario = (usuarioId, imdbId, texto) =>
  request('/comentarios', {
    method: 'POST',
    body: JSON.stringify({
      imdbId,
      usuario: { id: usuarioId },
      texto
    })
  })

// Categorias

export const listarCategorias = () =>
  request('/categorias')

export const criarCategoria = (nome) =>
  request('/categorias', {
    method: 'POST',
    body: JSON.stringify({ nome })
  })

export const listarCategoriasFilme = (imdbId) =>
  request(`/categorias/filme/${imdbId}`)

export const vincularCategoria = (categoriaId, imdbId) =>
  request(`/categorias/${categoriaId}/filmes/${imdbId}`, {
    method: 'POST'
  })

  export const listarFilmesPorCategoria = (categoriaId) =>
  request(`/categorias/${categoriaId}/filmes`)

// Grupos

export const criarGrupo = (nome, usuarioId) =>
  request('/grupos', {
    method: 'POST',
    body: JSON.stringify({
      nome,
      criadoPor: { id: usuarioId }
    })
  })

export const listarGrupos = (usuarioId) =>
  request(`/grupos/usuario/${usuarioId}`)

export const adicionarMembro = (grupoId, usuarioId) =>
  request(`/grupos/${grupoId}/membros/${usuarioId}`, {
    method: 'POST'
  })

// Votações

export const criarVotacao = (grupoId, titulo) =>
  request('/votacoes', {
    method: 'POST',
    body: JSON.stringify({
      grupo: { id: grupoId },
      titulo,
      status: 'aberta'
    })
  })

export const listarVotacoes = (grupoId) =>
  request(`/votacoes/grupo/${grupoId}`)

export const adicionarOpcao = (votacaoId, imdbId) =>
  request(`/votacoes/${votacaoId}/opcoes/${imdbId}`, {
    method: 'POST'
  })

export const registrarVoto = (votacaoId, opcaoId, usuarioId) =>
  request(
    `/votacoes/${votacaoId}/votar/${opcaoId}/usuario/${usuarioId}`,
    { method: 'POST' }
  )


export const listarOpcoes = (votacaoId) =>
  request(`/votacoes/${votacaoId}/opcoes`)

export const listarVotos = (votacaoId) =>
  request(`/votacoes/${votacaoId}/votos`)