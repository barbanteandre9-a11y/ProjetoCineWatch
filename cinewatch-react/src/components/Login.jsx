import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import { autenticarUsuario } from '../services/api.js'

export default function Login({ onLogin, onGoRegister }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro('') 
    try {
      const usuarioLogado = await autenticarUsuario(email, senha)
    
      onLogin(usuarioLogado)
      
    } catch (err) {
      console.error("Falha no login:", err)
      setErro('E-mail ou senha inválidos. Verifique seus dados.')
    } finally {
    }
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
        {erro && <div className="error">{erro}</div>}
        <button className="btn" type="submit">Iniciar Sessão</button>
        <div className="alt">
          Ainda não tem uma conta cadastrada?{' '}
          <a onClick={onGoRegister}>Realize o cadastro.</a>
        </div>
      </form>
    </section>
  )
}
