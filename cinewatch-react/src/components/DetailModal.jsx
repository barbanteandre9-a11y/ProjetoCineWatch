import { useEffect } from 'react'

export default function DetailModal({ movie, onToggleSeen, onRemove, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="ov modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box det modal-content" role="dialog" aria-label="Detalhes do filme">
        <button className="x" aria-label="Fechar" onClick={onClose}>×</button>
        <div className="pic" style={{ background: movie.c }}>{movie.t}</div>
        <div className="inf">
          <h1>{movie.t}</h1>
          <p className="sub">{movie.y} • {movie.m} min</p>
          <p>{movie.s}</p>
          <p><b>Diretor:</b> <span>{movie.d}</span></p>
          <p><b>Elenco principal:</b> <span>{movie.e}</span></p>
          <div className="acts">
            <button className="btn" onClick={onToggleSeen}>
              {movie.v ? 'Mover para Pendentes' : 'Marcar como Visto'}
            </button>
          
            <button 
              className="rm-icon-btn" 
              onClick={onRemove} 
              aria-label="Remover da Watchlist"
              title="Remover da Watchlist"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}