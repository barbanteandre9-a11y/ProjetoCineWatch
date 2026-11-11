import { useState } from 'react'
import Navbar from './Navbar.jsx'
import MovieCard from './MovieCard.jsx'
import AddModal from './AddModal.jsx'
import DetailModal from './DetailModal.jsx'
import { initialMovies } from '../data/movies.js'

export default function Dashboard({ userName, onLogout }) {
  const [movies, setMovies] = useState(initialMovies)
  const [filter, setFilter] = useState('all') // all | seen | pend
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  const selected = movies.find(m => m.id === selectedId) || null

  const visible = movies.filter(m =>
    (filter === 'all' || (filter === 'seen') === !!m.v) &&
    m.t.toLowerCase().includes(query.toLowerCase())
  )

  const markSeen = (id) =>
    setMovies(ms => ms.map(m => (m.id === id ? { ...m, v: 1 } : m)))

  const toggleSeen = (id) => {
    setMovies(ms => ms.map(m => (m.id === id ? { ...m, v: m.v ? 0 : 1 } : m)))
    setSelectedId(null)
  }

  const removeMovie = (id) => {
    setMovies(ms => ms.filter(m => m.id !== id))
    setSelectedId(null)
  }

  const addMovie = (movie) => setMovies(ms => [...ms, movie])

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
            placeholder="Buscar filmes para adicionar…"
            aria-label="Buscar"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        <div className="grid">
          {visible.length === 0 ? (
            <p style={{ color: 'var(--mute)' }}>
              Nenhum filme aqui ainda. Use “Adicionar” para buscar.
            </p>
          ) : (
            visible.map(m => (
              <MovieCard key={m.id} movie={m} onOpen={setSelectedId} onMarkSeen={markSeen} />
            ))
          )}
        </div>

        <p style={{ marginTop: 30 }}>
          <a style={{ color: 'var(--mute)', cursor: 'pointer' }} onClick={onLogout}>Sair</a>
        </p>
      </div>

      {addOpen && (
        <AddModal
          existingIds={movies.map(m => m.id)}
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
