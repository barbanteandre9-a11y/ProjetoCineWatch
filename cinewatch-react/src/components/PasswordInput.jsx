import { useState } from 'react'

export default function PasswordInput({ label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false)
  return (
    <label>
      {label}
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="eye"
        aria-label="Mostrar senha"
        onClick={() => setVisible(v => !v)}
      >
        👁
      </button>
    </label>
  )
}
