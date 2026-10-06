import { StyleSheet, View } from 'react-native'

import type { Achievement } from '@shared/api/types'
import { safeTimeZone } from '@shared/lib/datetime'
import { formatShortDate, todayIso } from '@shared/lib/days'

import { useCurrentUser } from '../../auth/context'
import { ErrorBox, Loading } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { ProgressBar } from '../../components/ProgressBar'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { useAchievements } from '../../features/achievements/achievementsApi'
import { useTheme } from '../../theme/ThemeProvider'
import { space } from '../../theme/tokens'

export default function AchievementsScreen() {
  const achievements = useAchievements()
  const unlocked = achievements.data?.filter((achievement) => achievement.unlocked).length ?? 0

  return (
    <Screen title="Conquistas" back onRefresh={() => achievements.refetch()}>
      {achievements.data && (
        <Text variant="small" tone="pencil">
          {unlocked} de {achievements.data.length} desbloqueadas. Elas são avaliadas a cada conclusão e na virada do dia.
        </Text>
      )}
      {achievements.isPending && <Loading />}
      {achievements.isError && <ErrorBox error={achievements.error} onRetry={() => void achievements.refetch()} />}
      <View>
        {achievements.data?.map((achievement) => (
          <AchievementRow key={achievement.code} achievement={achievement} />
        ))}
      </View>
    </Screen>
  )
}

function AchievementRow({ achievement }: { achievement: Achievement }) {
  const { colors } = useTheme()
  const zone = safeTimeZone(useCurrentUser().timeZone)
  return (
    <View style={[styles.row, { borderColor: colors.rule }]}>
      <View style={[styles.badge, { backgroundColor: achievement.unlocked ? colors.coinSoft : colors.paperSunk }]}>
        <Icon name={achievement.unlocked ? 'trophy' : 'lock'} size={20} color={achievement.unlocked ? colors.coinShade : colors.pencil} />
      </View>
      <View style={styles.text}>
        <Text variant="bodyBold">{achievement.name}</Text>
        <Text variant="small" tone="pencil">
          {achievement.description}
        </Text>
        {achievement.unlocked && achievement.unlockedAt ? (
          <Text variant="xs" tone="doneStrong">
            Desbloqueada em {formatShortDate(todayIso(zone, new Date(achievement.unlockedAt)))}
          </Text>
        ) : (
          <>
            <ProgressBar
              value={achievement.progress / achievement.threshold}
              height={10}
              label={`Progresso de ${achievement.name}`}
              now={achievement.progress}
              max={achievement.threshold}
            />
            <Text variant="xs" tone="pencil">
              {achievement.progress} de {achievement.threshold}
            </Text>
          </>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1 },
  badge: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: space[1] },
})
