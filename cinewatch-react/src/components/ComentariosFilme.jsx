import { useCallback, useState } from 'react'
import { listarComentarios, adicionarComentario } from '../services/api.js'
import useRecurso from './useRecurso.js'

export default function ComentariosFilme({ imdbId, userId }) {
  const carregar = useCallback(() => listarComentarios(imdbId), [imdbId])
  const { dados, erro, loading, recarregar } = useRecurso(carregar)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState('')

  async function publicar(e) {
    e.preventDefault()
    if (!texto.trim() || enviando) return
    setEnviando(true)
    setFalha('')
    try {
      await adicionarComentario(userId, imdbId, texto.trim())
      setTexto('')
      recarregar()
    } catch (err) {
      setFalha(err.message || 'Não foi possível publicar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="social-section">
      <h3>Comentários</h3>
      {loading && <p>Carregando comentários...</p>}
      {erro && <p role="alert" className="error">{erro}</p>}
      {!loading && !erro && !dados?.length && <p>Nenhum comentário ainda.</p>}
      {(dados || []).map(c => (
        <article className="social-item" key={c.id}>
          <strong>{c.usuario?.nome || 'Usuário'}</strong>
          <p>{c.texto}</p>
          {c.criadoEm && <small>{new Date(c.criadoEm).toLocaleString('pt-BR')}</small>}
        </article>
      ))}
      <form className="social-form" onSubmit={publicar}>
        <textarea aria-label="Seu comentário" placeholder="O que achou do filme?" value={texto} onChange={e => setTexto(e.target.value)} maxLength={1000} required />
        <button type="submit" className="social-btn" disabled={enviando || !texto.trim()}>{enviando ? 'Publicando...' : 'Publicar'}</button>
      </form>
      {falha && <p className="error" role="alert">{falha}</p>}
    </section>
  )
}
