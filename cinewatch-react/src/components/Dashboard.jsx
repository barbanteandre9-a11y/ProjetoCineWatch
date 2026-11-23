import { useEffect, useState } from 'react'
import Navbar from './Navbar.jsx'
import MovieCard from './MovieCard.jsx'
import AddModal from './AddModal.jsx'
import DetailModal from './DetailModal.jsx'
import { initialMovies } from '../data/movies.js'
import {
  adicionarFilme,
  atualizarStatus,
  listarWatchlist,
  removerFilme,
} from '../services/api.js'
import { hidratarWatchlist } from '../services/omdb.js'

export default function Dashboard({ userId, userName, onLogout }) {
  const [movies, setMovies] = useState(userId ? [] : initialMovies)
  const [loading, setLoading] = useState(Boolean(userId))
  const [filter, setFilter] = useState('all') // all | seen | pend
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    if (!userId) return

    let active = true
    setLoading(true)

    listarWatchlist(userId)
      .then((lista) => hidratarWatchlist(lista))
      .then((hidratados) => {
        if (active) setMovies(hidratados)
      })
      .catch((err) => {
        console.error('Erro ao carregar watchlist:', err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  const selected = movies.find((m) => m.id === selectedId) || null

  const visible = movies.filter(
    (m) =>
      (filter === 'all' || (filter === 'seen') === !!m.v) &&
      m.t.toLowerCase().includes(query.toLowerCase())
  )

  const markSeen = async (id) => {
    const target = movies.find((m) => m.id === id)
    if (userId && target?.watchlistId) {
      await atualizarStatus(target.watchlistId, 'visto')
    }
    setMovies((ms) => ms.map((m) => (m.id === id ? { ...m, v: 1 } : m)))
  }

  const toggleSeen = async (id) => {
    const target = movies.find((m) => m.id === id)
    const nextV = target?.v ? 0 : 1
    if (userId && target?.watchlistId) {
      await atualizarStatus(target.watchlistId, nextV === 1 ? 'visto' : 'pendente')
    }
    setMovies((ms) => ms.map((m) => (m.id === id ? { ...m, v: nextV } : m)))
    setSelectedId(null)
  }

  const removeMovie = async (id) => {
    const target = movies.find((m) => m.id === id)
    if (userId && target?.watchlistId) {
      await removerFilme(target.watchlistId)
    }
    setMovies((ms) => ms.filter((m) => m.id !== id))
    setSelectedId(null)
  }

  const addMovie = async (movie) => {
    let movieToSave = movie
    if (userId) {
      const saved = await adicionarFilme(userId, movie.id)
      movieToSave = { ...movie, watchlistId: saved?.id }
    }
    setMovies((ms) => [...ms, movieToSave])
  }

  return (
    <section>
      <Navbar
        filter={filter}
        onFilter={setFilter}
        onOpenAdd={() => setAddOpen(true)}
        userName={userName}
      />
      <div className="wrap">
        <div className="head">
          <h1>Minha Lista:</h1>
          <input
            className="search"
            placeholder="Filtrar na minha lista…"
            aria-label="Buscar"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="grid">
          {loading ? (
            <p style={{ color: 'var(--mute)' }}>Carregando filmes…</p>
          ) : visible.length === 0 ? (
            <p style={{ color: 'var(--mute)' }}>
              Nenhum filme aqui ainda. Use “Adicionar” para buscar.
            </p>
          ) : (
            visible.map((m) => (
              <MovieCard key={m.id} movie={m} onOpen={setSelectedId} onMarkSeen={markSeen} />
            ))
          )}
        </div>

        <p style={{ marginTop: 30 }}>
          <a style={{ color: 'var(--mute)', cursor: 'pointer' }} onClick={onLogout}>
            Sair
          </a>
        </p>
      </div>

      {addOpen && (
        <AddModal
          existingIds={movies.map((m) => m.id)}
          onAdd={addMovie}
          onClose={() => setAddOpen(false)}
        />
      )}
      {selected && (
        <DetailModal
          movie={selected}
          onToggleSeen={() => toggleSeen(selected.id)}
          onRemove={() => removeMovie(selected.id)}
          onClose={() => setSelectedId(null)}
        />
      )}
    </section>
  )
}