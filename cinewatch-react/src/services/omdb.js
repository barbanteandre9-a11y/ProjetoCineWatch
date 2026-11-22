import { grad } from '../data/movies.js'

const API_KEY = import.meta.env.VITE_OMDB_API_KEY
const BASE_URL = 'https://www.omdbapi.com/'

const DEFAULT_BG = grad('#1f2937', '#111827')

function formatCover(poster) {
  if (poster && poster !== 'N/A') {
    return `url("${poster}") center/cover no-repeat`
  }
  return DEFAULT_BG
}

function parseRuntime(runtime) {
  if (!runtime || runtime === 'N/A') return 0
  const mins = parseInt(runtime, 10)
  return Number.isNaN(mins) ? 0 : mins
}

function parseRating(rating) {
  if (!rating || rating === 'N/A') return 0
  const num = parseFloat(rating)
  return Number.isNaN(num) ? 0 : num
}

/**
 * Busca filmes pelo título para o AddModal
 */
export async function buscarFilmesOmdb(termo) {
  if (!termo?.trim()) return []

  const url = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(termo.trim())}&type=movie`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Erro HTTP ${res.status} na OMDb`)

  const data = await res.json()
  if (data.Response === 'False' || !data.Search) return []

  return data.Search.map((item) => ({
    id: item.imdbID,
    t: item.Title,
    y: item.Year,
    poster: item.Poster !== 'N/A' ? item.Poster : null,
    c: formatCover(item.Poster),
  }))
}

/**
 * Busca os detalhes completos por imdbId e converte para o formato do CineWatch
 */
export async function buscarDetalhesOmdb(imdbId, status = 'pendente', watchlistId = null) {
  const url = `${BASE_URL}?apikey=${API_KEY}&i=${encodeURIComponent(imdbId)}&plot=full`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Erro HTTP ${res.status} na OMDb`)

  const data = await res.json()
  if (data.Response === 'False') {
    throw new Error(data.Error || `Filme ${imdbId} não encontrado na OMDb`)
  }

  return {
    id: data.imdbID,
    watchlistId,
    t: data.Title,
    y: Number.parseInt(data.Year, 10) || data.Year,
    m: parseRuntime(data.Runtime),
    n: parseRating(data.imdbRating),
    poster: data.Poster !== 'N/A' ? data.Poster : null,
    c: formatCover(data.Poster),
    d: data.Director && data.Director !== 'N/A' ? data.Director : '—',
    e: data.Actors && data.Actors !== 'N/A' ? data.Actors : '—',
    s: data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Sinopse indisponível.',
    v: String(status).toLowerCase() === 'visto' ? 1 : 0,
  }
}

/**
 * Hidrata uma lista vinda da API Spring Boot ([{ id, imdbId, status }]) com dados da OMDb
 */
export async function hidratarWatchlist(watchlistApi = []) {
  const filmes = await Promise.all(
    watchlistApi.map(async (item) => {
      try {
        return await buscarDetalhesOmdb(item.imdbId, item.status, item.id)
      } catch (err) {
        console.error(err)
        return null
      }
    })
  )
  return filmes.filter(Boolean)
}