import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'

export default function Login({ onLogin, onGoRegister }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO (André): validar com a API
    onLogin({ email, senha })
  }

  return (
    <section className="auth">
      <form className="form" onSubmit={handleSubmit}>
        <div className="brand">CineWatch</div>
        <label>
          E-mail
          <input
            type="email"
            placeholder="voce@email.com"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>
        <PasswordInput
          label="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          autoComplete="current-password"
        />
        <button className="btn" type="submit">Iniciar Sessão</button>
        <div className="alt">
          Ainda não tem uma conta cadastrada?{' '}
          <a onClick={onGoRegister}>Realize o cadastro.</a>
        </div>
      </form>
    </section>
  )
}
