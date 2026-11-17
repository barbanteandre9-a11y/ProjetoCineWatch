import { useEffect, useRef, useState } from 'react'
import { grad, searchDb } from '../data/movies.js'

export default function AddModal({ existingIds, onAdd, onClose }) {
  const [term, setTerm] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const q = term.toLowerCase()
  const results = q ? searchDb.filter(x => x[1].toLowerCase().includes(q)) : []

  const handleAdd = (x) => {
    // TODO (André): POST /api/watchlist com { imdbId }
    onAdd({
      id: x[0], t: x[1], y: x[2], m: 120, n: 8.0,
      c: grad(x[3], x[4]), d: '—', e: '—',
      s: 'Sinopse carregada da OMDb.', v: 0,
    })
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
          onChange={e => setTerm(e.target.value)}
        />
        <div>
          {results.map(x => {
            const has = existingIds.includes(x[0])
            return (
              <div className="row" key={x[0]}>
                <div className="th" style={{ background: grad(x[3], x[4]) }}></div>
                <div className="i">
                  <div>{x[1]}</div>
                  <small>{x[2]}</small>
                </div>
                <button className="plus" disabled={has} aria-label="Adicionar" onClick={() => handleAdd(x)}>
                  {has ? '✓' : '+'}
                </button>
              </div>
            )
          })}
          {q && results.length === 0 && (
            <p style={{ color: 'var(--mute)' }}>Nenhum resultado para essa busca.</p>
          )}
        </div>
      </div>
    </div>
  )
}
