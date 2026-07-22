import { COLORS } from '@/constants/colors'
import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, Text, View } from 'react-native'
import type { ToastConfig, ToastConfigParams } from 'react-native-toast-message'

type Variant = 'success' | 'error' | 'info'

const VARIANTS: Record<
  Variant,
  { icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  success: { icon: 'checkmark-circle', color: COLORS.income },
  error: { icon: 'alert-circle', color: COLORS.expense },
  info: { icon: 'information-circle', color: COLORS.primary },
}

function CustomToast({
  variant,
  text1,
  text2,
}: {
  variant: Variant
} & ToastConfigParams<unknown>) {
  const { icon, color } = VARIANTS[variant]

  return (
    <View style={[styles.container, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={24} color={color} style={styles.icon} />
      <View style={styles.textContainer}>
        {!!text1 && <Text style={styles.title}>{text1}</Text>}
        {!!text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  )
}

export const toastConfig: ToastConfig = {
  success: (params) => <CustomToast variant="success" {...params} />,
  error: (params) => <CustomToast variant="error" {...params} />,
  info: (params) => <CustomToast variant="info" {...params} />,
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderLeftWidth: 5,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  icon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  message: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
})
