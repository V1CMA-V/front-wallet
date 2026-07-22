import { StatusBar } from 'expo-status-bar'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { COLORS } from '../constants/colors'

const SafeScreen = ({ children }) => {
  const insets = useSafeAreaInsets()

  return (
    <View
      style={{
        paddingTop: insets.top,
        flex: 1,
        backgroundColor: COLORS.background,
      }}
    >
      {/* Íconos oscuros para que se vean sobre el fondo claro */}
      <StatusBar style="dark" />
      {children}
    </View>
  )
}

export default SafeScreen
