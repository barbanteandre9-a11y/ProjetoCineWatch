import { useState } from 'react'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import Dashboard from './components/Dashboard.jsx'

export default function App() {
  // 'login' | 'register' | 'dash'  (o protótipo original começava no dashboard)
  const [screen, setScreen] = useState('dash')
  const [user, setUser] = useState({ nome: 'UserName' })

  const enter = (u) => {
    setUser({ nome: u?.nome || 'UserName' })
    setScreen('dash')
  }

  if (screen === 'login') {
    return <Login onLogin={enter} onGoRegister={() => setScreen('register')} />
  }
  if (screen === 'register') {
    return <Register onRegister={enter} onGoLogin={() => setScreen('login')} />
  }
  return <Dashboard userName={user.nome} onLogout={() => setScreen('login')} />
}
