import { useCallback, useState } from 'react'
import { listarOpcoes, listarVotos, adicionarOpcao, registrarVoto } from '../services/api.js'
import { buscarFilmesOmdb, buscarDetalhesOmdb } from '../services/omdb.js'
import useRecurso from './useRecurso.js'

export default function VotacaoPainel({ votacao, userId }) {
  const carregar = useCallback(async () => {
    const [opcoes, votos] = await Promise.all([listarOpcoes(votacao.id), listarVotos(votacao.id)])
    const filmes = await Promise.all(opcoes.map(async o => {
      try { const filme = await buscarDetalhesOmdb(o.imdbId); return { ...o, titulo: filme.t } }
      catch { return { ...o, titulo: o.imdbId } }
    }))
    return { opcoes: filmes, votos }
  }, [votacao.id])
  const { dados, erro, loading, recarregar } = useRecurso(carregar)
  const [termo, setTermo] = useState('')
  const [resultados, setResultados] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [busy, setBusy] = useState(false)
  const [falha, setFalha] = useState('')
  const aberta = votacao.status === 'aberta'
  const votos = dados?.votos || []
  const meuVoto = votos.find(v => Number(v.usuarioId) === Number(userId))

  async function buscar(e) {
    e.preventDefault()
    if (!termo.trim() || buscando) return
    setBuscando(true); setFalha(''); setResultados([])
    try { setResultados(await buscarFilmesOmdb(termo.trim())) }
    catch (err) { setFalha(err.message || 'Falha na busca.') }
    finally { setBuscando(false) }
  }

  async function executar(acao) {
    if (busy) return
    setBusy(true); setFalha('')
    try { await acao(); recarregar() }
    catch (err) { setFalha(err.status === 409 ? 'Operação já realizada ou votação encerrada.' : (err.message || 'Falha ao salvar.')); recarregar() }
    finally { setBusy(false) }
  }

  return (
    <article className="social-section">
      <h4>{votacao.titulo} — {votacao.status}</h4>
      <button type="button" className="social-btn" disabled={loading || busy} onClick={recarregar}>Atualizar resultados</button>
      {loading && <p>Carregando votação...</p>}
      {erro && <p className="error" role="alert">{erro}</p>}
      {!loading && !erro && !dados?.opcoes.length && <p>Nenhuma opção ainda.</p>}
      {(dados?.opcoes || []).map(o => {
        const total = votos.filter(v => Number(v.opcaoId) === Number(o.id)).length
        const escolhido = Number(meuVoto?.opcaoId) === Number(o.id)
        return <div className="social-item social-line" key={o.id}>
          <span>{o.titulo} — {total} voto(s){escolhido ? ' (seu voto)' : ''}</span>
          <button type="button" className="social-btn" disabled={!aberta || !!meuVoto || busy || loading || !!erro} onClick={() => executar(() => registrarVoto(votacao.id, o.id, userId))}>Votar</button>
        </div>
      })}
      {aberta && <>
        <form className="social-form" onSubmit={buscar}>
          <input aria-label="Buscar opção de filme" placeholder="Buscar filme para votação" value={termo} onChange={e => setTermo(e.target.value)} required />
          <button className="social-btn" disabled={buscando || !termo.trim()}>{buscando ? 'Buscando...' : 'Buscar'}</button>
        </form>
        {resultados.map(f => <div className="social-item social-line" key={f.id}>
          <span>{f.t} ({f.y})</span>
          <button type="button" className="social-btn" disabled={busy || loading || !!erro || !!dados?.opcoes.some(o => o.imdbId === f.id)} onClick={() => executar(() => adicionarOpcao(votacao.id, f.id))}>Adicionar opção</button>
        </div>)}
      </>}
      {falha && <p className="error" role="alert">{falha}</p>}
    </article>
  )
}
