import { useState } from 'react'
import { Linking } from 'react-native'
import { router } from 'expo-router'

import { SITE_URL } from '../../api/config'
import { asApiError, type ApiError } from '../../api/errors'
import { useAuth } from '../../auth/context'
import { Button } from '../../components/Button'
import { Field, FormAlert } from '../../components/Field'
import { Text } from '../../components/Text'
import { AuthPanel } from '../../features/auth/AuthPanel'

/** Fuso do aparelho (ex.: America/Sao_Paulo): define quando cada dia começa e termina. */
function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'
  } catch {
    return 'America/Sao_Paulo'
  }
}

export default function RegisterScreen() {
  const { register } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [referralCode, setReferralCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await register({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
        timeZone: deviceTimeZone(),
        referralCode: referralCode.trim() || null,
      })
    } catch (err) {
      setError(asApiError(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthPanel
      title="Criar conta"
      footer={
        <Button variant="quiet" onPress={() => router.replace('/entrar')}>
          Já tem conta? Entrar
        </Button>
      }
    >
      {error && <FormAlert>{error.message}</FormAlert>}
      <Field
        label="Como quer ser chamado"
        value={displayName}
        onChangeText={setDisplayName}
        autoComplete="name"
        maxLength={40}
        error={error?.fieldErrors.displayName}
      />
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={error?.fieldErrors.email}
      />
      <Field
        label="Senha"
        hint="Pelo menos 8 caracteres."
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={error?.fieldErrors.password}
      />
      <Field
        label="Código de convite"
        hint="Opcional. Se um amigo te convidou, ele ganha um pet quando você cumprir o primeiro dia."
        value={referralCode}
        onChangeText={(text) => setReferralCode(text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8))}
        autoCapitalize="characters"
        autoCorrect={false}
        error={error?.fieldErrors.referralCode}
      />
      <Text variant="xs" tone="pencil">
        Ao criar a conta, você concorda com os{' '}
        <Text variant="xsBold" tone="pen" accessibilityRole="link" onPress={() => void Linking.openURL(`${SITE_URL}/termos`)}>
          Termos de uso
        </Text>{' '}
        e a{' '}
        <Text variant="xsBold" tone="pen" accessibilityRole="link" onPress={() => void Linking.openURL(`${SITE_URL}/privacidade`)}>
          Política de privacidade
        </Text>{' '}
        do GasmTask.
      </Text>
      <Button block disabled={submitting || displayName.trim().length < 2 || !email || password.length < 8} onPress={() => void submit()}>
        {submitting ? 'Criando…' : 'Criar conta'}
      </Button>
    </AuthPanel>
  )
}
