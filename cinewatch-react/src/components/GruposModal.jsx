import { useCallback, useState } from 'react'
import { listarGrupos, criarGrupo, adicionarMembro, listarVotacoes, criarVotacao } from '../services/api.js'
import VotacaoPainel from './VotacaoPainel.jsx'
import useRecurso from './useRecurso.js'

function GrupoPainel({ grupo, userId, recarregarGrupos }) {
  const carregar = useCallback(() => listarVotacoes(grupo.id), [grupo.id])
  const { dados, erro, loading, recarregar } = useRecurso(carregar)
  const [amigo, setAmigo] = useState('')
  const [titulo, setTitulo] = useState('')
  const [busy, setBusy] = useState(false)
  const [falha, setFalha] = useState('')
  const criador = Number(grupo.criadoPor?.id) === Number(userId)

  async function executar(acao) {
    if (busy) return
    setBusy(true); setFalha('')
    try { await acao() }
    catch (err) { setFalha(err.message || 'Falha ao salvar.') }
    finally { setBusy(false) }
  }

  function incluir(e) {
    e.preventDefault()
    if (!/^[1-9]\d*$/.test(amigo.trim())) return
    executar(async () => {
      await adicionarMembro(grupo.id, amigo.trim())
      setAmigo(''); recarregarGrupos()
    })
  }

  function iniciar(e) {
    e.preventDefault()
    if (!titulo.trim()) return
    executar(async () => {
      await criarVotacao(grupo.id, titulo.trim())
      setTitulo(''); recarregar()
    })
  }

  return <section className="social-section">
    <h3>{grupo.nome}</h3>
    <p>Membros: {(grupo.membros || []).map(m => m.nome).join(', ') || '—'}</p>
    {criador && <form className="social-form" onSubmit={incluir}>
      <input aria-label="ID do amigo" placeholder="ID do amigo" inputMode="numeric" pattern="[1-9][0-9]*" value={amigo} onChange={e => setAmigo(e.target.value)} required />
      <button className="social-btn" disabled={busy}>Adicionar amigo</button>
    </form>}
    <h3>Votações</h3>
    <form className="social-form" onSubmit={iniciar}>
      <input aria-label="Título da votação" placeholder="Qual filme vamos assistir?" maxLength={150} value={titulo} onChange={e => setTitulo(e.target.value)} required />
      <button className="social-btn" disabled={busy || !titulo.trim()}>Criar votação</button>
    </form>
    {falha && <p className="error" role="alert">{falha}</p>}
    {loading && <p>Carregando votações...</p>}
    {erro && <p className="error" role="alert">{erro}</p>}
    {!loading && !erro && !dados?.length && <p>Nenhuma votação ainda.</p>}
    {(dados || []).map(v => <VotacaoPainel key={v.id} votacao={v} userId={userId} />)}
  </section>
}

export default function GruposModal({ userId, onClose }) {
  const carregar = useCallback(() => listarGrupos(userId), [userId])
  const { dados, erro, loading, recarregar } = useRecurso(carregar)
  const [nome, setNome] = useState('')
  const [selecionado, setSelecionado] = useState(null)
  const [busy, setBusy] = useState(false)
  const [falha, setFalha] = useState('')
  const grupo = (dados || []).find(g => g.id === selecionado)

  async function criar(e) {
    e.preventDefault()
    if (!nome.trim() || busy) return
    setBusy(true); setFalha('')
    try {
      const novo = await criarGrupo(nome.trim(), userId)
      setNome(''); setSelecionado(novo.id); recarregar()
    } catch (err) { setFalha(err.message || 'Não foi possível criar o grupo.') }
    finally { setBusy(false) }
  }

  return <div className="ov modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="box social-modal" role="dialog" aria-modal="true" aria-label="Grupos de amigos">
      <button type="button" className="x" aria-label="Fechar" onClick={onClose}>×</button>
      <h2>Grupos de amigos</h2>
      <p>Seu ID para compartilhar com amigos: <strong>{userId}</strong></p>
      <form className="social-form" onSubmit={criar}>
        <input aria-label="Nome do grupo" placeholder="Nome do grupo" maxLength={100} value={nome} onChange={e => setNome(e.target.value)} required />
        <button className="social-btn" disabled={busy || !nome.trim()}>Criar grupo</button>
      </form>
      {falha && <p className="error" role="alert">{falha}</p>}
      {loading && <p>Carregando grupos...</p>}
      {erro && <p className="error" role="alert">{erro}</p>}
      {!loading && !erro && !dados?.length && <p>Você ainda não participa de grupos.</p>}
      <div className="social-tags">
        {(dados || []).map(g => <button type="button" className="social-btn" aria-pressed={selecionado === g.id} key={g.id} onClick={() => setSelecionado(g.id)}>{g.nome}</button>)}
      </div>
      {grupo && <GrupoPainel key={grupo.id} grupo={grupo} userId={userId} recarregarGrupos={recarregar} />}
    </div>
  </div>
}
