import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import { criarUsuario } from '../services/api.js'

export default function Register({ onRegister, onGoLogin }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO (André): chamar criarUsuario() da API
    criarUsuario(nome, email, senha)
    onRegister({ nome, email, senha })
  }

  return (
    <section className="auth">
      <form className="form" onSubmit={handleSubmit}>
        <div className="brand">CineWatch</div>
        <h2>Criar nova conta</h2>
        <label>
          Nome
          <input type="text" autoComplete="name" value={nome} onChange={e => setNome(e.target.value)} />
        </label>
        <label>
          E-mail
          <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <PasswordInput label="Senha" value={senha} onChange={e => setSenha(e.target.value)} autoComplete="new-password" />
        <PasswordInput label="Confirmar Senha" value={confirmar} onChange={e => setConfirmar(e.target.value)} autoComplete="new-password" />
        <button className="btn" type="submit">Registrar</button>
        <div className="alt">
          Já possui uma conta? <a onClick={onGoLogin}>Iniciar sessão</a>
        </div>
      </form>
    </section>
  )
}
