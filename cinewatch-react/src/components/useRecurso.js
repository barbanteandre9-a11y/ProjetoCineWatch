import { useEffect, useState } from 'react'

export default function useRecurso(carregar) {
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(true)
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativo = true
    setLoading(true)
    setErro('')
    Promise.resolve().then(carregar).then(resultado => {
      if (ativo) setDados(resultado)
    }).catch(err => {
      if (ativo) setErro(err.message || 'Falha ao carregar dados.')
    }).finally(() => {
      if (ativo) setLoading(false)
    })
    return () => { ativo = false }
  }, [carregar, versao])

  return { dados, erro, loading, recarregar: () => setVersao(v => v + 1) }
}
