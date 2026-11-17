export default function Navbar({ filter, onFilter, onOpenAdd, userName }) {
  const pill = (key, label) => (
    <button className={`pill ${filter === key ? 'on' : ''}`} onClick={() => onFilter(key)}>
      {label}
    </button>
  )
  return (
    <nav className="nav">
      <span className="logo">CineWatch</span>
      {pill('all', 'Watchlist')}
      {pill('seen', 'Já Vistos')}
      {pill('pend', 'Filmes')}
      <button className="pill add" onClick={onOpenAdd}>Adicionar</button>
      <span className="user">{userName} <span className="avatar"></span></span>
    </nav>
  )
}
