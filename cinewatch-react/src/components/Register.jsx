import { useState } from 'react'
import PasswordInput from './PasswordInput.jsx'
import { criarUsuario } from '../services/api.js'

export default function Register({ onRegister, onGoLogin }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro('')

    if (loading) return

    if (!nome.trim() || !email.trim() || !senha || !confirmar) {
      setErro('Preencha todos os campos.')
      return
    }

    if (senha !== confirmar) {
      setErro('As senhas não coincidem.')
      return
    }

    if (senha.length < 8) {
      setErro('A senha deve possuir pelo menos 8 caracteres.')
      return
    }

    setLoading(true)

    try {
      const usuarioCriado = await criarUsuario(
        nome.trim(),
        email.trim().toLowerCase(),
        senha
      )

      onRegister(usuarioCriado)

    } catch (err) {
      console.error('Erro no cadastro:', err)

      if (err.status === 409) {
        setErro('Este e-mail já está cadastrado.')
      } else {
        setErro('Não foi possível realizar o cadastro.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth">
      <form className="form" onSubmit={handleSubmit}>
        <div className="brand">CineWatch</div>
        <h2>Criar nova conta</h2>

        <label>
          Nome
          <input
            type="text"
            autoComplete="name"
            value={nome}
            maxLength={100}
            onChange={e => setNome(e.target.value)}
            required
          />
        </label>

        <label>
          E-mail
          <input
            type="email"
            autoComplete="email"
            value={email}
            maxLength={150}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </label>

        <PasswordInput
          label="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          autoComplete="new-password"
        />

        <PasswordInput
          label="Confirmar Senha"
          value={confirmar}
          onChange={e => setConfirmar(e.target.value)}
          autoComplete="new-password"
        />

        {erro && <div className="error">{erro}</div>}

        <button
          className="btn"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Cadastrando...' : 'Registrar'}
        </button>

        <div className="alt">
          Já possui uma conta?{' '}
          <a onClick={onGoLogin}>Iniciar sessão</a>
        </div>
      </form>
    </section>
  )
}