import { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'

import type { Occurrence } from '@shared/api/types'
import { formatTime, plural } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { Sheet } from '../../components/Sheet'
import { Text } from '../../components/Text'
import { ToggleGroup } from '../../components/ToggleGroup'
import type { ProofPhoto } from '../../lib/proofPhoto'
import { useTheme } from '../../theme/ThemeProvider'
import { PX, radius, space } from '../../theme/tokens'
import { useAttachProof, useCompleteOccurrence, useProofImage } from './todayApi'

type Props = { occurrence: Occurrence | null; isToday: boolean; onClose: () => void }

/** Ações de uma tarefa do dia: concluir, concluir com foto (câmera ou galeria), mandar a foto depois ou vê-la. */
export function CompleteSheet({ occurrence, isToday, onClose }: Props) {
  return (
    <Sheet open={occurrence !== null} title={occurrence?.title ?? ''} onClose={onClose}>
      {occurrence && <Content key={occurrence.id} occurrence={occurrence} isToday={isToday} onDone={onClose} />}
    </Sheet>
  )
}

type PickResult = { kind: 'photo'; photo: ProofPhoto } | { kind: 'denied' } | { kind: 'canceled' }

/** Pede a foto pela câmera ou pela galeria, separando "negou a permissão" de "desistiu". */
async function pickPhoto(source: 'camera' | 'library'): Promise<PickResult> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (!permission.granted) return { kind: 'denied' }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 }
  const result =
    source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options)
  if (result.canceled || !result.assets?.[0]) return { kind: 'canceled' }
  const asset = result.assets[0]
  return { kind: 'photo', photo: { uri: asset.uri, mimeType: asset.mimeType, fileName: asset.fileName } }
}

function Content({ occurrence, isToday, onDone }: { occurrence: Occurrence; isToday: boolean; onDone: () => void }) {
  const complete = useCompleteOccurrence()
  const attach = useAttachProof()
  const [optionId, setOptionId] = useState<string | null>(occurrence.options[0]?.id ?? null)
  const [denied, setDenied] = useState(false)
  const time = formatTime(occurrence.plannedTime)
  const error = complete.error ?? attach.error
  const busy = complete.isPending || attach.isPending
  const pending = occurrence.status === 'PENDING'

  async function withPhoto(source: 'camera' | 'library') {
    const picked = await pickPhoto(source)
    if (picked.kind === 'canceled') return
    if (picked.kind === 'denied') {
      setDenied(true)
      return
    }
    setDenied(false)
    const { photo } = picked
    if (pending) complete.mutate({ occurrence, photo, optionId }, { onSuccess: onDone })
    else attach.mutate({ occurrence, photo }, { onSuccess: onDone })
  }

  return (
    <View style={styles.content}>
      <Text tone="pencil">
        {time ? `Planejada para ${time}` : 'Sem horário'}
        {occurrence.goal ? ', meta da semana' : occurrence.kind === 'EXTRA' ? ', extra' : ', obrigatória'}
      </Text>

      {pending && isToday && (
        <>
          <Text>
            Vale {plural(occurrence.points, 'ponto', 'pontos')} e {plural(occurrence.coins, 'moeda', 'moedas')}. Ganha mais 1
            moeda com foto{occurrence.plannedTime ? ' e 1 se concluir perto do horário planejado' : ''}.
          </Text>
          {occurrence.options.length > 0 && (
            <View style={styles.options}>
              <Text variant="smallLabel">O que você fez?</Text>
              <ToggleGroup
                label="Opção feita"
                value={optionId ?? ''}
                options={occurrence.options.map((option) => ({ value: option.id, label: option.name }))}
                onChange={setOptionId}
              />
            </View>
          )}
          {occurrence.requiresProof ? (
            <Text variant="small" tone="pencil">
              Essa missão pede uma foto para ser concluída.
            </Text>
          ) : (
            <Button block disabled={busy} onPress={() => complete.mutate({ occurrence, optionId }, { onSuccess: onDone })}>
              <Icon name="check" size={20} color="#ffffff" strokeWidth={3} />
              <Text variant="label" tone="onPen">
                Concluir
              </Text>
            </Button>
          )}
          <PhotoButtons disabled={busy} onPick={withPhoto} primary={occurrence.requiresProof} />
        </>
      )}

      {pending && !isToday && (
        <Text variant="small" tone="pencil">
          Só dá para concluir no próprio dia.
        </Text>
      )}

      {occurrence.status === 'COMPLETED' && (
        <>
          <Text>
            Concluída{occurrence.onTime ? ' no horário' : ''}: +{plural(occurrence.earnedPoints ?? 0, 'ponto', 'pontos')} e +
            {plural(occurrence.earnedCoins ?? 0, 'moeda', 'moedas')}.
          </Text>
          {occurrence.proofAttached ? (
            <ProofPreview occurrenceId={occurrence.id} />
          ) : (
            isToday && (
              <>
                <Text variant="small" tone="pencil">
                  Mande a foto até o fim do dia e ganhe +1 moeda.
                </Text>
                <PhotoButtons disabled={busy} onPick={withPhoto} />
              </>
            )
          )}
        </>
      )}

      {occurrence.status === 'MISSED' && (
        <Text variant="small" tone="pencil">
          Essa tarefa ficou sem conclusão no dia dela.
        </Text>
      )}

      {busy && <Loading label="Enviando…" />}
      {denied && !busy && (
        <Text variant="small" tone="pencil">
          Sem foto: se o app não pediu permissão, libere a câmera e as fotos nos ajustes do celular.
        </Text>
      )}
      {error && (
        <Text variant="smallBold" tone="danger" accessibilityRole="alert">
          {asApiError(error).message}
        </Text>
      )}
    </View>
  )
}

function PhotoButtons({ disabled, onPick, primary = false }: { disabled: boolean; onPick: (source: 'camera' | 'library') => void; primary?: boolean }) {
  const { colors } = useTheme()
  const textColor = primary ? colors.onPen : colors.ink
  return (
    <View style={styles.photoRow}>
      <Button variant={primary ? 'primary' : 'secondary'} disabled={disabled} onPress={() => onPick('camera')} style={styles.photoButton} block>
        <Icon name="camera" size={20} color={textColor} />
        <Text variant="label" color={textColor}>
          Tirar foto
        </Text>
      </Button>
      <Button variant="secondary" disabled={disabled} onPress={() => onPick('library')} style={styles.photoButton} block>
        <Icon name="image" size={20} />
        <Text variant="label">Da galeria</Text>
      </Button>
    </View>
  )
}

function ProofPreview({ occurrenceId }: { occurrenceId: string }) {
  const { colors } = useTheme()
  const image = useProofImage(occurrenceId)
  if (image.isError) {
    return (
      <Text variant="small" tone="pencil">
        Não foi possível carregar a foto.
      </Text>
    )
  }
  if (!image.data) return <Loading label="Carregando a foto…" />
  return (
    <Image
      source={{ uri: image.data }}
      accessibilityLabel="Foto enviada como prova"
      style={[styles.photo, { borderColor: colors.line }]}
      resizeMode="cover"
    />
  )
}

const styles = StyleSheet.create({
  content: { gap: space[4] },
  options: { gap: space[2] },
  photoRow: { flexDirection: 'row', gap: space[3] },
  photoButton: { flex: 1 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderWidth: PX, borderRadius: radius.m },
})
