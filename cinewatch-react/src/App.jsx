import { useState } from 'react'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import Dashboard from './components/Dashboard.jsx'

function recuperarUsuario() {
  try {
    const salvo = sessionStorage.getItem('cinewatch-user')
    const usuario = salvo ? JSON.parse(salvo) : null

    return usuario?.id ? usuario : null
  } catch {
    return null
  }
}

export default function App() {
  const [user, setUser] = useState(recuperarUsuario)

  const [screen, setScreen] = useState(
    user ? 'dash' : 'login'
  )

  const enter = (u) => {
    if (!u || !u.id) {
      throw new Error('A API não retornou um usuário válido.')
    }

    const usuario = {
      id: u.id,
      nome: u.nome
    }

    sessionStorage.setItem(
      'cinewatch-user',
      JSON.stringify(usuario)
    )

    setUser(usuario)
    setScreen('dash')
  }

  const logout = () => {
    sessionStorage.removeItem('cinewatch-user')

    setUser(null)
    setScreen('login')
  }

  if (screen === 'register') {
    return (
      <Register
        onRegister={enter}
        onGoLogin={() => setScreen('login')}
      />
    )
  }

  if (screen === 'dash' && user) {
    return (
      <Dashboard
        userId={user.id}
        userName={user.nome}
        onLogout={logout}
      />
    )
  }

  return (
    <Login
      onLogin={enter}
      onGoRegister={() => setScreen('register')}
    />
  )
}