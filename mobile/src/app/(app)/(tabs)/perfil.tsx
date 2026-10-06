import { useEffect, useState } from 'react'
import { Linking, Platform, Pressable, Share, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'

import type { Plan, ReminderSettings, User } from '@shared/api/types'
import { wornCodes } from '@shared/game/pixel/items'
import { detectTimeZone, formatLongDate, safeTimeZone } from '@shared/lib/datetime'
import { formatTime } from '@shared/lib/days'
import { isMasterTitle, titleLabel } from '@shared/lib/titles'

import { SITE_URL } from '../../../api/config'
import { asApiError } from '../../../api/errors'
import { useAuth, useCurrentUser } from '../../../auth/context'
import { Button } from '../../../components/Button'
import { Chips, TimeField, Toggle } from '../../../components/Choice'
import { Loading } from '../../../components/Feedback'
import { Field, FormAlert } from '../../../components/Field'
import { Icon, type IconName } from '../../../components/Icon'
import { PixelBox } from '../../../components/PixelBox'
import { RankBadge } from '../../../components/RankBadge'
import { Screen } from '../../../components/Screen'
import { Sheet } from '../../../components/Sheet'
import { Text } from '../../../components/Text'
import { ToggleGroup } from '../../../components/ToggleGroup'
import {
  useDeleteAccount,
  useExportData,
  useProfile,
  useReferrals,
  useUpdateProfile,
  type ProfileChanges,
} from '../../../features/profile/profileApi'
import { ItemSticker } from '../../../features/store/ItemSticker'
import { useMyRank } from '../../../features/ranking/rankingApi'
import { enableNotifications, notificationsAllowed } from '../../../features/reminders/ReminderScheduler'
import { useReminderSettings, useUpdateReminderSettings } from '../../../features/reminders/remindersApi'
import { useCharacter } from '../../../features/store/storeApi'
import { Avatar } from '../../../game/Avatar'
import { useTheme, type ThemePreference } from '../../../theme/ThemeProvider'
import { radius, space } from '../../../theme/tokens'

const PLAN_LABEL: Record<Plan, string> = { FREE: 'Plano Grátis', PRO: 'Plano Pro' }

/** Perfil: o jogador, os atalhos da coleção e os ajustes (aparência, lembretes, conta e dados). */
export default function ProfileScreen() {
  const { data: profile, refetch } = useProfile(useCurrentUser())
  return (
    <Screen tabs onRefresh={() => refetch()}>
      <PlayerCard profile={profile} />
      <Shortcuts />
      <Section title="Jogador">
        <ProfileForm key={`${profile.displayName}|${profile.rankingVisible}`} profile={profile} />
      </Section>
      <Section title="Convide amigos">
        <InviteSection />
      </Section>
      <Section title="Aparência">
        <AppearanceSection />
      </Section>
      <Section title="Lembretes">
        <RemindersSection />
      </Section>
      <Section title="Conta">
        <AccountSection profile={profile} />
      </Section>
    </Screen>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.section, { borderTopColor: colors.rule }]}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  )
}

/** Cartão do jogador: o personagem, o nome, o título, o elo e o plano. */
function PlayerCard({ profile }: { profile: User }) {
  const { colors } = useTheme()
  const character = useCharacter()
  const rank = useMyRank()
  const title = character.data?.activeTitle ?? profile.activeTitle
  const strength = character.data?.attributes.find((status) => status.attribute === 'STRENGTH')?.level ?? 1
  return (
    <PixelBox shadow="step" contentStyle={styles.player}>
      <Pressable onPress={() => router.push('/personagem')} accessibilityRole="button" accessibilityLabel="Ver o personagem" style={[styles.playerAvatar, { backgroundColor: colors.paperSunk }]}>
        <Avatar wearing={wornCodes(character.data)} sleeping={character.data?.state === 'SLEEPING'} strength={strength} scale={4} />
      </Pressable>
      <View style={styles.playerText}>
        <Text variant="title" numberOfLines={1}>
          {profile.displayName}
        </Text>
        {title && (
          <Text variant="smallLabel" color={isMasterTitle(title) ? colors.coinShade : colors.pen}>
            {titleLabel(title)}
          </Text>
        )}
        <View style={styles.playerMeta}>
          {rank.data && <RankBadge rank={rank.data.status} size="s" />}
          <Text variant="xsBold" tone="pencil">
            {PLAN_LABEL[profile.plan]}
          </Text>
        </View>
      </View>
    </PixelBox>
  )
}

const SHORTCUTS: readonly { label: string; icon: IconName; href: '/conquistas' | '/quarto' | '/personagem' | '/livros' }[] = [
  { label: 'Personagem', icon: 'shirt', href: '/personagem' },
  { label: 'Quarto', icon: 'sofa', href: '/quarto' },
  { label: 'Livros', icon: 'book', href: '/livros' },
  { label: 'Conquistas', icon: 'trophy', href: '/conquistas' },
]

function Shortcuts() {
  const { colors } = useTheme()
  return (
    <View style={styles.shortcuts}>
      {SHORTCUTS.map((shortcut) => (
        <Pressable
          key={shortcut.href}
          onPress={() => router.push(shortcut.href)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.shortcut, { borderColor: colors.line, backgroundColor: pressed ? colors.paperSunk : colors.paperRaised }]}
        >
          <Icon name={shortcut.icon} size={22} />
          <Text variant="xsBold" numberOfLines={1}>
            {shortcut.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

function ProfileForm({ profile }: { profile: User }) {
  const update = useUpdateProfile()
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [rankingVisible, setRankingVisible] = useState(profile.rankingVisible)
  const deviceZone = detectTimeZone()
  const changes: ProfileChanges = {}
  if (displayName.trim() !== profile.displayName) changes.displayName = displayName.trim()
  if (rankingVisible !== profile.rankingVisible) changes.rankingVisible = rankingVisible
  const dirty = Object.keys(changes).length > 0
  const error = update.error ? asApiError(update.error) : null

  return (
    <View style={styles.form}>
      {error && Object.keys(error.fieldErrors).length === 0 && <FormAlert>{error.message}</FormAlert>}
      <Field label="Nome" autoComplete="nickname" maxLength={40} value={displayName} onChangeText={setDisplayName} error={error?.fieldErrors.displayName} />
      <Toggle
        label="Aparecer no ranking"
        hint="Desligado, seu nome não aparece no ranking para outras pessoas."
        value={rankingVisible}
        onChange={setRankingVisible}
      />
      <View style={styles.zone}>
        <Text variant="smallLabel">Fuso horário</Text>
        <Text>{profile.timeZone.replaceAll('_', ' ')}</Text>
        <Text variant="small" tone="pencil">
          Define quando cada dia começa e termina para as suas missões.
        </Text>
        {deviceZone !== profile.timeZone && (
          <Button variant="secondary" small disabled={update.isPending} onPress={() => update.mutate({ timeZone: deviceZone })}>
            {`Usar o do celular (${deviceZone.replaceAll('_', ' ')})`}
          </Button>
        )}
      </View>
      <View style={styles.row}>
        <Button disabled={!dirty || update.isPending} onPress={() => update.mutate(changes)}>
          {update.isPending ? 'Salvando…' : 'Salvar'}
        </Button>
        {update.isSuccess && !dirty && (
          <Text variant="smallBold" tone="doneStrong" accessibilityLiveRegion="polite">
            Salvo.
          </Text>
        )}
      </View>
    </View>
  )
}

/** Código de convite: quem entra com ele e cumpre o primeiro dia dá um pet para o seu quarto. */
function InviteSection() {
  const { colors } = useTheme()
  const referrals = useReferrals()
  if (!referrals.data) return referrals.isPending ? <Loading /> : null
  const { code, invited, fulfilled, pets } = referrals.data
  const share = () =>
    void Share.share({
      message: `Estou usando o GasmTask para cumprir minhas tarefas e evoluir meu personagem. Entra com o meu código ${code} e me ajuda a ganhar um pet! ${SITE_URL}`,
    })
  return (
    <View style={styles.form}>
      <Text variant="small" tone="pencil">
        Quando alguém entra com o seu código e cumpre o primeiro dia, você ganha um pet para o quarto: o gato no primeiro amigo e
        o cachorro no segundo.
      </Text>
      <View style={[styles.code, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
        <Text variant="title" accessibilityLabel={`Seu código: ${code.split('').join(' ')}`}>
          {code}
        </Text>
        <Button small variant="secondary" onPress={share}>
          Compartilhar
        </Button>
      </View>
      <Text variant="small">
        {invited === 0
          ? 'Ninguém entrou com o seu código ainda.'
          : `${invited} ${invited === 1 ? 'pessoa entrou' : 'pessoas entraram'} com o seu código; ${fulfilled} já ${fulfilled === 1 ? 'cumpriu' : 'cumpriram'} o primeiro dia.`}
      </Text>
      {pets.map((pet) => (
        <View key={pet.code} style={styles.row}>
          <ItemSticker item={pet} />
          <Text variant="smallBold">{pet.name} está na sua coleção</Text>
        </View>
      ))}
    </View>
  )
}

const THEMES: readonly { value: ThemePreference; label: string }[] = [
  { value: 'auto', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
]

function AppearanceSection() {
  const { preference, setPreference } = useTheme()
  return (
    <>
      <ToggleGroup label="Tema" value={preference} options={THEMES} onChange={setPreference} />
      <Text variant="small" tone="pencil">
        No automático, o app segue o modo claro ou escuro do celular.
      </Text>
    </>
  )
}

const LEAD_OPTIONS = [0, 5, 10, 15, 30, 60]

function leadLabel(minutes: number): string {
  if (minutes === 0) return 'Na hora'
  return minutes < 60 ? `${minutes} min antes` : '1 hora antes'
}

function RemindersSection() {
  const settings = useReminderSettings()
  if (settings.isPending) return <Loading />
  if (settings.isError) return <FormAlert>{asApiError(settings.error).message}</FormAlert>
  return (
    <>
      <NotificationPermission />
      <ReminderForm saved={settings.data} />
    </>
  )
}

function ReminderForm({ saved }: { saved: ReminderSettings }) {
  const update = useUpdateReminderSettings()
  const [tasksEnabled, setTasksEnabled] = useState(saved.tasksEnabled)
  const [leadMinutes, setLeadMinutes] = useState(saved.leadMinutes)
  const [bedtime, setBedtime] = useState(formatTime(saved.bedtime) ?? '')
  const [wakeTime, setWakeTime] = useState(formatTime(saved.wakeTime) ?? '')
  const draft: ReminderSettings = { tasksEnabled, leadMinutes, bedtime: bedtime || null, wakeTime: wakeTime || null }
  const dirty =
    draft.tasksEnabled !== saved.tasksEnabled ||
    draft.leadMinutes !== saved.leadMinutes ||
    draft.bedtime !== (formatTime(saved.bedtime) ?? null) ||
    draft.wakeTime !== (formatTime(saved.wakeTime) ?? null)
  const error = update.error ? asApiError(update.error) : null

  return (
    <View style={styles.form}>
      {error && <FormAlert>{error.message}</FormAlert>}
      <Toggle label="Avisar das tarefas" hint="Só das que têm horário e ainda estão pendentes." value={tasksEnabled} onChange={setTasksEnabled} />
      <Chips
        label="Antecedência"
        options={LEAD_OPTIONS.map((minutes) => ({ value: String(minutes), label: leadLabel(minutes) }))}
        selected={[String(leadMinutes)]}
        onToggle={(value) => setLeadMinutes(Number(value))}
      />
      <TimeField label="Hora de dormir" value={bedtime} onChange={setBedtime} hint="Vazio desliga esse lembrete." />
      <TimeField label="Hora de acordar" value={wakeTime} onChange={setWakeTime} hint="Vazio desliga esse lembrete." />
      <View style={styles.row}>
        <Button disabled={!dirty || update.isPending} onPress={() => update.mutate(draft)}>
          {update.isPending ? 'Salvando…' : 'Salvar lembretes'}
        </Button>
        {update.isSuccess && !dirty && (
          <Text variant="smallBold" tone="doneStrong" accessibilityLiveRegion="polite">
            Salvo.
          </Text>
        )}
      </View>
    </View>
  )
}

/** Os lembretes viram notificações agendadas no próprio celular; aqui a pessoa libera (ou vê que já liberou). */
function NotificationPermission() {
  const queryClient = useQueryClient()
  const [allowed, setAllowed] = useState<boolean | null>(null)

  useEffect(() => {
    void notificationsAllowed().then(setAllowed)
  }, [])

  if (Platform.OS === 'web') {
    return (
      <Text variant="small" tone="pencil">
        Os avisos aparecem no app do celular.
      </Text>
    )
  }
  if (allowed === null) return null
  if (allowed) {
    return (
      <Text variant="smallBold" tone="doneStrong">
        Avisos ligados neste celular.
      </Text>
    )
  }
  return (
    <View style={styles.form}>
      <Text variant="small" tone="pencil">
        Para receber os lembretes com o app fechado, permita os avisos.
      </Text>
      <Button
        variant="secondary"
        onPress={async () => {
          const granted = await enableNotifications()
          setAllowed(granted)
          // Refaz a agenda de avisos com a permissão nova
          if (granted) void queryClient.resetQueries({ queryKey: ['reminders', 'week'] })
          else void Linking.openSettings()
        }}
      >
        Avisar no celular
      </Button>
    </View>
  )
}

/** Conta: e-mail, plano, sair, baixar os dados e excluir a conta (LGPD), mais os links legais. */
function AccountSection({ profile }: { profile: User }) {
  const { colors } = useTheme()
  const { logout } = useAuth()
  const exportData = useExportData()
  const [deleting, setDeleting] = useState(false)

  return (
    <>
      <View style={styles.facts}>
        <Fact label="E-mail" value={profile.email} />
        <Fact label="Desde" value={formatLongDate(profile.createdAt, safeTimeZone(profile.timeZone))} />
        <Fact label="Plano" value={profile.plan === 'FREE' ? `${PLAN_LABEL.FREE} · tudo liberado no lançamento` : PLAN_LABEL[profile.plan]} />
      </View>
      <Button variant="secondary" block onPress={() => void logout()}>
        Sair da conta
      </Button>
      <Text variant="small" tone="pencil">
        Baixe tudo o que o GasmTask guarda sobre você: missões, histórico, moedas e coleção.
      </Text>
      {exportData.error && <FormAlert>{asApiError(exportData.error).message}</FormAlert>}
      <Button variant="secondary" block disabled={exportData.isPending} onPress={() => exportData.mutate()}>
        {exportData.isPending ? 'Preparando…' : 'Baixar meus dados'}
      </Button>
      <View style={styles.links}>
        <Button variant="quiet" small onPress={() => void Linking.openURL(`${SITE_URL}/privacidade`)}>
          Privacidade
        </Button>
        <Button variant="quiet" small onPress={() => void Linking.openURL(`${SITE_URL}/termos`)}>
          Termos de uso
        </Button>
        <Button variant="quiet" small tone="danger" onPress={() => setDeleting(true)}>
          Excluir conta
        </Button>
      </View>
      <Text variant="xs" tone="pencil" center style={{ color: colors.pencil }}>
        GasmTask
      </Text>
      <Sheet open={deleting} title="Excluir sua conta?" onClose={() => setDeleting(false)}>
        <DeleteAccountForm onCancel={() => setDeleting(false)} />
      </Sheet>
    </>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.fact, { borderColor: colors.rule }]}>
      <Text variant="small" tone="pencil">
        {label}
      </Text>
      <Text variant="smallBold" style={styles.factValue}>
        {value}
      </Text>
    </View>
  )
}

function DeleteAccountForm({ onCancel }: { onCancel: () => void }) {
  const remove = useDeleteAccount()
  const [password, setPassword] = useState('')
  const error = remove.error ? asApiError(remove.error) : null
  return (
    <View style={styles.form}>
      <Text>Isso apaga de vez suas missões, o histórico, as moedas, a coleção, o personagem e as fotos de prova. Não dá para desfazer.</Text>
      {error && Object.keys(error.fieldErrors).length === 0 && <FormAlert>{error.message}</FormAlert>}
      <Field
        label="Sua senha"
        secureTextEntry
        autoComplete="current-password"
        value={password}
        onChangeText={setPassword}
        error={error?.fieldErrors.password}
      />
      <Button block tone="danger" disabled={!password || remove.isPending} onPress={() => remove.mutate(password)}>
        {remove.isPending ? 'Excluindo…' : 'Excluir para sempre'}
      </Button>
      <Button variant="quiet" onPress={onCancel}>
        Cancelar
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: space[3], paddingTop: space[4], borderTopWidth: 1 },
  player: { flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[3] },
  playerAvatar: { width: 88, height: 104, alignItems: 'center', justifyContent: 'flex-end', borderRadius: radius.m, overflow: 'hidden' },
  playerText: { flex: 1, gap: space[1] },
  playerMeta: { flexDirection: 'row', alignItems: 'center', gap: space[3], flexWrap: 'wrap' },
  shortcuts: { flexDirection: 'row', gap: space[2] },
  shortcut: { flex: 1, alignItems: 'center', gap: space[1], paddingVertical: space[3], borderWidth: 2, borderBottomWidth: 5, borderRadius: radius.m },
  form: { gap: space[4] },
  zone: { gap: space[1], alignItems: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  facts: { gap: 0 },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: space[3], paddingVertical: space[2], borderBottomWidth: 1 },
  factValue: { flexShrink: 1, textAlign: 'right' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] },
  code: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3], padding: space[3], borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.m },
})
