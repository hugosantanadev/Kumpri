import { StyleSheet, View } from 'react-native'

import type { DailyChallenge } from '@shared/api/types'
import { challengeGoal, challengeName } from '@shared/lib/challenges'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormAlert } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useCheckHabit } from './todayApi'

/**
 * Desafios do dia, em linhas simples: hábitos (sem celular, água, versículo…) a pessoa marca com "Fiz"; os das
 * tarefas mostram o quanto falta e se cumprem sozinhos.
 */
export function ChallengesPanel({ challenges }: { challenges: DailyChallenge[] }) {
  const check = useCheckHabit()
  if (challenges.length === 0) return null
  return (
    <View style={styles.list}>
      {challenges.map((challenge) => (
        <ChallengeRow
          key={challenge.code}
          challenge={challenge}
          busy={check.isPending}
          onCheck={() => check.mutate(challenge.code)}
        />
      ))}
      {check.error && <FormAlert>{asApiError(check.error).message}</FormAlert>}
    </View>
  )
}

function ChallengeRow({ challenge, busy, onCheck }: { challenge: DailyChallenge; busy: boolean; onCheck: () => void }) {
  const { colors } = useTheme()
  const done = challenge.completed
  return (
    <View
      style={styles.row}
      accessible={done || !challenge.manual}
      accessibilityLabel={`${challengeName(challenge.code)}. ${challengeGoal(challenge)} ${done ? 'Feito.' : ''}`}
    >
      <View
        style={[
          styles.mark,
          { borderColor: done ? colors.doneStrong : colors.line, backgroundColor: done ? colors.done : 'transparent' },
        ]}
      >
        {done && <Icon name="check" size={16} color={colors.onBright} strokeWidth={3} />}
      </View>
      <View style={styles.text}>
        <Text variant="bodyBold" tone={done ? 'pencil' : 'ink'} style={done && styles.struck}>
          {challengeName(challenge.code)}
        </Text>
        <Text variant="small" tone="pencil">
          {challengeGoal(challenge)}
        </Text>
      </View>
      {done ? (
        <Text variant="xsBold" tone="doneStrong">
          +{challenge.xpReward} XP
        </Text>
      ) : challenge.manual ? (
        <Button small variant="secondary" disabled={busy} onPress={onCheck} label={`Fiz: ${challengeName(challenge.code)}`}>
          Fiz
        </Button>
      ) : (
        <Text variant="smallBold" tone="pencil">
          {challenge.progress}/{challenge.target}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  mark: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  text: { flex: 1, gap: 1 },
  struck: { textDecorationLine: 'line-through' },
})
