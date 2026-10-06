import { StyleSheet, View } from 'react-native'

import type { DailyChallenge } from '@shared/api/types'
import { challengeGoal, challengeName } from '@shared/lib/challenges'
import { plural } from '@shared/lib/days'

import { Icon } from '../../components/Icon'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

/** Desafios do dia: três metas que mudam todo dia, valendo XP e moedas. */
export function ChallengesPanel({ challenges }: { challenges: DailyChallenge[] }) {
  const { colors } = useTheme()
  if (challenges.length === 0) return null
  const done = challenges.filter((challenge) => challenge.completed).length

  return (
    <View style={styles.panel}>
      <View style={styles.head}>
        <Text variant="heading" accessibilityRole="header">
          Desafios do dia
        </Text>
        <Text variant="smallBold" tone="pencil">
          {done} de {challenges.length}
        </Text>
      </View>
      {challenges.map((challenge) => (
        <View
          key={challenge.code}
          accessible
          accessibilityLabel={`${challengeName(challenge.code)}, ${challengeGoal(challenge)} ${challenge.completed ? 'Cumprido.' : `${challenge.progress} de ${challenge.target}.`}`}
          style={[
            styles.challenge,
            {
              borderColor: challenge.completed ? colors.line : colors.rule,
              backgroundColor: challenge.completed ? colors.coinSoft : colors.paperRaised,
            },
          ]}
        >
          <View
            style={[
              styles.mark,
              {
                borderColor: colors.line,
                backgroundColor: challenge.completed ? colors.done : colors.penSoft,
              },
            ]}
          >
            {challenge.completed ? (
              <Icon name="check" size={18} color={colors.onBright} strokeWidth={3} />
            ) : (
              <Text variant="tiny">
                {challenge.progress}/{challenge.target}
              </Text>
            )}
          </View>
          <View style={styles.text}>
            <Text variant="bodyBold">{challengeName(challenge.code)}</Text>
            <Text variant="small" tone="pencil">
              {challengeGoal(challenge)}
            </Text>
          </View>
          <Text variant="xsBold" tone="pencil" style={styles.reward}>
            +{challenge.xpReward} XP{challenge.coinReward > 0 ? `\n+${plural(challenge.coinReward, 'moeda', 'moedas')}` : ''}
          </Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { gap: space[2] },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  challenge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderWidth: 2,
    borderRadius: radius.m,
  },
  mark: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  text: { flex: 1 },
  reward: { textAlign: 'right' },
})
