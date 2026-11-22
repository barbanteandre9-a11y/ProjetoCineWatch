import { useEffect, useRef, useState } from 'react'
import { buscarDetalhesOmdb, buscarFilmesOmdb } from '../services/omdb.js'

export default function AddModal({ existingIds, onAdd, onClose }) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [addingId, setAddingId] = useState(null)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const q = term.trim()
    if (!q) {
      setResults([])
      setError('')
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const lista = await buscarFilmesOmdb(q)
        setResults(lista)
      } catch (err) {
        console.error(err)
        setError('Erro ao buscar filmes na OMDb.')
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [term])

  const handleAdd = async (item) => {
    setAddingId(item.id)
    try {
      const filmeCompleto = await buscarDetalhesOmdb(item.id, 'pendente')
      await onAdd(filmeCompleto)
    } catch (err) {
      console.error(err)
      setError('Não foi possível carregar os detalhes deste filme.')
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="ov modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box add modal-content" role="dialog" aria-label="Adicionar filme">
        <button className="x" aria-label="Fechar" onClick={onClose}>×</button>
        <h2 style={{ margin: 0, fontWeight: 400 }}>Qual filme deseja adicionar?</h2>
        <input
          ref={inputRef}
          placeholder="Digite o nome do filme…"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <div>
          {loading && <p style={{ color: 'var(--mute)' }}>Buscando na OMDb…</p>}
          {error && <p style={{ color: '#e74c3c' }}>{error}</p>}

          {!loading && results.map((x) => {
            const has = existingIds.includes(x.id)
            const isAdding = addingId === x.id
            return (
              <div className="row" key={x.id}>
                <div className="th" style={{ background: x.c }}></div>
                <div className="i">
                  <div>{x.t}</div>
                  <small>{x.y}</small>
                </div>
                <button
                  className="plus"
                  disabled={has || isAdding}
                  aria-label="Adicionar"
                  onClick={() => handleAdd(x)}
                >
                  {has ? '✓' : isAdding ? '…' : '+'}
                </button>
              </div>
            )
          })}

          {!loading && !error && term.trim() && results.length === 0 && (
            <p style={{ color: 'var(--mute)' }}>Nenhum resultado para essa busca.</p>
          )}
        </div>
      </div>
    </div>
  )
}