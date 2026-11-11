export default function MovieCard({ movie, onOpen, onMarkSeen }) {
  return (
    <button className={`card ${movie.v ? 'seen' : ''}`} onClick={() => onOpen(movie.id)}>
      <div className="poster" style={{ background: movie.c }}>
        <span className="imdb">★ {movie.n}</span>
        <span
          className="chk"
          role="button"
          aria-label="Marcar como visto"
          onClick={(e) => { e.stopPropagation(); onMarkSeen(movie.id) }}
        >
          ✓
        </span>
        <span className="tint"></span>
        <span className="mark">✓</span>
        {movie.t.length > 22 ? '' : movie.t}
      </div>
      <div className="t">{movie.t}</div>
    </button>
  )
}
