import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '../theme/ThemeProvider'
import { PX, radius, space } from '../theme/tokens'
import { Icon } from './Icon'
import { Text } from './Text'

type Props = { open: boolean; title: string; onClose: () => void; children: ReactNode }

/** Painel que sobe da parte de baixo da tela. Tocar fora, o botão de fechar ou o "voltar" do Android fecham. */
export function Sheet({ open, title, onClose, children }: Props) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel="Fechar" />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.paperRaised,
              borderColor: colors.line,
              paddingBottom: insets.bottom + space[6],
              borderTopColor: colors.coin,
            },
          ]}
          accessibilityViewIsModal
        >
          <View style={styles.head}>
            <Text variant="title" style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={12} style={styles.close}>
              <Icon name="cross" color={colors.pencil} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '90%',
    borderWidth: PX,
    borderTopWidth: 6,
    borderBottomWidth: 0,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    paddingTop: space[4],
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], paddingHorizontal: space[4] },
  title: { flex: 1 },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  content: { padding: space[4], gap: space[4] },
})
