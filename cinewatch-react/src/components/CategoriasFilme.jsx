import { useCallback, useState } from 'react'
import { listarCategorias, listarCategoriasFilme, criarCategoria, vincularCategoria } from '../services/api.js'
import useRecurso from './useRecurso.js'

export default function CategoriasFilme({ imdbId, onCategoriasChange }) {
  const carregar = useCallback(async () => {
    const [todas, vinculadas] = await Promise.all([listarCategorias(), listarCategoriasFilme(imdbId)])
    return { todas, vinculadas }
  }, [imdbId])
  const { dados, erro, loading, recarregar } = useRecurso(carregar)
  const [nome, setNome] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [busy, setBusy] = useState(false)
  const [falha, setFalha] = useState('')
  const vinculadas = dados?.vinculadas || []
  const disponiveis = (dados?.todas || []).filter(c => !vinculadas.some(v => v.id === c.id))

  async function executar(acao) {
    if (busy) return
    setBusy(true)
    setFalha('')
    try { await acao(); recarregar() }
    catch (err) { setFalha(err.message || 'Não foi possível salvar.'); recarregar() }
    finally { setBusy(false) }
  }

  function criar(e) {
    e.preventDefault()
    if (!nome.trim()) return
    executar(async () => {
      await criarCategoria(nome.trim())
      setNome('')
      onCategoriasChange?.()
    })
  }

  function vincular(e) {
    e.preventDefault()
    if (!categoriaId) return
    executar(async () => {
      await vincularCategoria(categoriaId, imdbId)
      setCategoriaId('')
      onCategoriasChange?.()
    })
  }

  return (
    <section className="social-section">
      <h3>Categorias</h3>
      {loading && <p>Carregando categorias...</p>}
      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="social-tags">
        {vinculadas.map(c => <span className="social-tag" key={c.id}>{c.nome}</span>)}
        {!loading && !erro && !vinculadas.length && <span>Sem categorias.</span>}
      </div>
      <form className="social-form" onSubmit={vincular}>
        <select aria-label="Categoria existente" value={categoriaId} onChange={e => setCategoriaId(e.target.value)} required>
          <option value="">Selecione uma categoria</option>
          {disponiveis.map(c => <option value={c.id} key={c.id}>{c.nome}</option>)}
        </select>
        <button className="social-btn" disabled={busy || loading || !categoriaId}>Vincular</button>
      </form>
      <form className="social-form" onSubmit={criar}>
        <input aria-label="Nova categoria" placeholder="Nova categoria" maxLength={50} value={nome} onChange={e => setNome(e.target.value)} required />
        <button className="social-btn" disabled={busy || !nome.trim()}>Criar categoria</button>
      </form>
      {falha && <p className="error" role="alert">{falha}</p>}
    </section>
  )
}
