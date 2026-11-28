import { useEffect, useState } from 'react'
import Navbar from './Navbar.jsx'
import MovieCard from './MovieCard.jsx'
import AddModal from './AddModal.jsx'
import DetailModal from './DetailModal.jsx'
import GruposModal from './GruposModal.jsx'
import './social.css'
import {
  adicionarFilme,
  atualizarStatus,
  listarWatchlist,
  removerFilme,
  listarCategorias,
  listarFilmesPorCategoria
} from '../services/api.js'
import { hidratarWatchlist } from '../services/omdb.js'

export default function Dashboard({ userId, userName, onLogout }) {
  const [movies, setMovies] = useState([])
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(Boolean(userId))
  const [filter, setFilter] = useState('all') // all | seen | pend
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [gruposOpen, setGruposOpen] = useState(false)
  const [categorias, setCategorias] = useState([])
  const [categoriaFiltro, setCategoriaFiltro] = useState('all')
  const [resultadoCategoria, setResultadoCategoria] = useState(null)
  const [erroCategorias, setErroCategorias] = useState('')
  const [versaoCategorias, setVersaoCategorias] = useState(0)

  useEffect(() => {
  if (!userId) return

  let active = true

  async function carregarWatchlist() {
    setLoading(true)
    setErro('')

    try {
      const lista = await listarWatchlist(userId)
      const filmes = await hidratarWatchlist(lista)

      if (active) {
        setMovies(filmes)
      }

    } catch (err) {
      console.error('Erro ao carregar watchlist:', err)

      if (active) {
        setErro('Não foi possível carregar sua lista.')
      }

    } finally {
      if (active) {
        setLoading(false)
      }
    }
  }

  carregarWatchlist()

  return () => {
    active = false
  }
}, [userId])

useEffect(() => {
  let active = true

  async function carregarCategorias() {
    setErroCategorias('')

    try {
      const lista = await listarCategorias()

      if (active) {
        setCategorias(lista)
      }

    } catch (err) {
      console.error('Erro ao carregar categorias:', err)

      if (active) {
        setErroCategorias('Não foi possível carregar as categorias.')
      }
    }
  }

  carregarCategorias()

  return () => {
    active = false
  }
}, [versaoCategorias])

useEffect(() => {
  if (categoriaFiltro === 'all') return

  let active = true

  async function carregarFilmesDaCategoria() {
    try {
      const ids = await listarFilmesPorCategoria(categoriaFiltro)

      if (active) {
        setResultadoCategoria({
          categoria: categoriaFiltro,
          versao: versaoCategorias,
          ids,
          erro: ''
        })
      }

    } catch (err) {
      console.error('Erro ao filtrar categoria:', err)

      if (active) {
        setResultadoCategoria({
          categoria: categoriaFiltro,
          versao: versaoCategorias,
          ids: [],
          erro: 'Não foi possível filtrar por categoria.'
        })
      }
    }
  }

  carregarFilmesDaCategoria()

  return () => {
    active = false
  }
}, [categoriaFiltro, versaoCategorias])

  const selected = movies.find((m) => m.id === selectedId) || null

  const resultadoAtual =
  resultadoCategoria?.categoria === categoriaFiltro &&
  resultadoCategoria?.versao === versaoCategorias
    ? resultadoCategoria
    : null

const carregandoCategoria =
  categoriaFiltro !== 'all' && !resultadoAtual

const visible = movies.filter((m) => {
  const correspondeStatus =
    filter === 'all' ||
    (filter === 'seen') === !!m.v

  const correspondePesquisa =
    m.t.toLowerCase().includes(
      query.trim().toLowerCase()
    )

  const correspondeCategoria =
    categoriaFiltro === 'all' ||
    (resultadoAtual?.ids.includes(m.id) ?? false)

  return (
    correspondeStatus &&
    correspondePesquisa &&
    correspondeCategoria
  )
})

  const alterarSituacao = async (id, novoStatus) => {
  setErro('')

  try {
    const target = movies.find(m => m.id === id)

    if (!target?.watchlistId) {
      throw new Error('Registro não encontrado.')
    }

    await atualizarStatus(
      target.watchlistId,
      novoStatus
    )

    setMovies(ms =>
      ms.map(m =>
        m.id === id
          ? { ...m, v: novoStatus === 'visto' ? 1 : 0 }
          : m
      )
    )

    setSelectedId(null)

  } catch (err) {
    console.error(err)
    setErro('Não foi possível alterar o status do filme.')
  }
}

const markSeen = (id) =>
  alterarSituacao(id, 'visto')

const toggleSeen = (id) => {
  const target = movies.find(m => m.id === id)

  if (!target) return

  return alterarSituacao(
    id,
    target.v ? 'pendente' : 'visto'
  )
}

  const removeMovie = async (id) => {
  setErro('')

  const confirmar = window.confirm(
    'Deseja remover este filme da sua lista?'
  )

  if (!confirmar) return

  try {
    const target = movies.find(m => m.id === id)

    if (!target?.watchlistId) {
      throw new Error('Registro não encontrado.')
    }

    await removerFilme(target.watchlistId)

    setMovies(ms => ms.filter(m => m.id !== id))
    setSelectedId(null)

  } catch (err) {
    console.error(err)
    setSelectedId(null)
    setErro('Não foi possível remover o filme.')
  }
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
        onOpenGroups={() => setGruposOpen(true)}
        userName={userName}
      />
      <div className="wrap">
        <div className="head">
  <h1>Minha Lista:</h1>

  <div className="search-container">
    <input
      className="search"
      placeholder="Filtrar na minha lista…"
      aria-label="Buscar"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />

    <button
      type="button"
      className="clear-search"
      onClick={() => setQuery('')}
      disabled={!query}
      title="Limpar pesquisa"
      aria-label="Limpar pesquisa"
    >
      ×
    </button>
  </div>

  <select
    className="category-filter"
    value={categoriaFiltro}
    onChange={(e) => {
      setResultadoCategoria(null)
      setCategoriaFiltro(e.target.value)
    }}
    aria-label="Filtrar por categoria"
  >
    <option value="all">
      Todas as categorias
    </option>

    {categorias.map((categoria) => (
      <option
        key={categoria.id}
        value={categoria.id}
      >
        {categoria.nome}
      </option>
    ))}
  </select>
</div>

        {erro && <div className="error"> {erro}</div>}

        <div className="grid">
  {loading || carregandoCategoria ? (
    <p>Carregando filmes…</p>

  ) : resultadoAtual?.erro ? (
    <p className="error">{resultadoAtual.erro}</p>

  ) : visible.length === 0 ? (
    <p style={{ color: 'var(--mute)' }}>
      {movies.length === 0
        ? 'Sua lista está vazia. Adicione um filme.'
        : 'Nenhum filme corresponde aos filtros selecionados.'}
    </p>

  ) : (
    visible.map((m) => (
      <MovieCard
        key={m.id}
        movie={m}
        onOpen={setSelectedId}
        onMarkSeen={markSeen}
      />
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
          key={selected.id}
          movie={selected}
          userId={userId}
          onToggleSeen={() => toggleSeen(selected.id)}
          onRemove={() => removeMovie(selected.id)}
          onClose={() => setSelectedId(null)}
          onCategoriasChange={() =>
            setVersaoCategorias(v => v + 1)
          }
        />
      )}
      {gruposOpen && (
        <GruposModal
        userId={userId}
        onClose={() => setGruposOpen(false)}
        />
      )}
    </section>
  )
}