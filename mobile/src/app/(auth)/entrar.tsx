import { useState } from 'react'
import { router } from 'expo-router'

import { asApiError, type ApiError } from '../../api/errors'
import { useAuth } from '../../auth/context'
import { Button } from '../../components/Button'
import { Field, FormAlert } from '../../components/Field'
import { AuthPanel } from '../../features/auth/AuthPanel'

export default function LoginScreen() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await login({ email: email.trim(), password }) // com a sessão aberta, o app troca de tela sozinho
    } catch (err) {
      setError(asApiError(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthPanel
      title="Entrar"
      footer={
        <Button variant="quiet" onPress={() => router.replace('/cadastro')}>
          Ainda não tem conta? Criar conta
        </Button>
      }
    >
      {error && <FormAlert>{error.message}</FormAlert>}
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={error?.fieldErrors.email}
      />
      <Field
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={() => void submit()}
        error={error?.fieldErrors.password}
      />
      <Button block disabled={submitting || !email || !password} onPress={() => void submit()}>
        {submitting ? 'Entrando…' : 'Entrar'}
      </Button>
    </AuthPanel>
  )
}
