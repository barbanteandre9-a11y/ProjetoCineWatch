import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import { autenticarUsuario } from '../services/api.js'

export default function Login({ onLogin, onGoRegister }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro('')

    if (loading) return

    if (!email.trim() || !senha) {
      setErro('Informe o e-mail e a senha.')
      return
    }

    setLoading(true)

    try {
      const usuarioLogado = await autenticarUsuario(
        email.trim().toLowerCase(),
        senha
      )

      onLogin(usuarioLogado)

    } catch (err) {
      console.error('Falha no login:', err)

      if (err.status === 401) {
        setErro('E-mail ou senha inválidos.')
      } else if (err.status === 502 || err.status === 504) {
        setErro('Servidor indisponível. Tente novamente.')
      } else {
        setErro('Não foi possível realizar o login.')
      }

    } finally {
      setLoading(false)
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
            required
          />
        </label>

        <PasswordInput
          label="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          autoComplete="current-password"
        />

        {erro && <div className="error">{erro}</div>}

        <button
          className="btn"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Entrando...' : 'Iniciar Sessão'}
        </button>

        <div className="alt">
          Ainda não tem uma conta cadastrada?{' '}
          <a onClick={onGoRegister}>
            Realize o cadastro.
          </a>
        </div>
      </form>
    </section>
  )
}