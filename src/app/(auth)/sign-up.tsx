import { styles } from '@/assets/styles/auth.styles'
import { COLORS } from '@/constants/colors'
import { useSignUp } from '@clerk/expo'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { type Href, useRouter } from 'expo-router'
import { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = useState('')
  const [password, setPassword] = useState('')
  const [pendingVerification, setPendingVerification] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const isLoading = fetchStatus === 'fetching'

  // Handle submission of the sign-up form
  const onSignUpPress = async () => {
    setError('')

    // Start the sign-up with email + password (new @clerk/expo API)
    const { error: signUpError } = await signUp.password({
      emailAddress,
      password,
    })

    if (signUpError) {
      if (signUpError.code === 'form_identifier_exists') {
        setError('That email address is already in use. Please try another.')
      } else {
        setError(signUpError.longMessage ?? 'An error occurred. Please try again.')
      }
      console.log(JSON.stringify(signUpError, null, 2))
      return
    }

    // Send the user an email with a verification code
    const { error: codeError } = await signUp.verifications.sendEmailCode()
    if (codeError) {
      setError(codeError.longMessage ?? 'Could not send the verification code.')
      console.log(JSON.stringify(codeError, null, 2))
      return
    }

    // Show the second form to capture the OTP code
    setPendingVerification(true)
  }

  // Handle submission of the verification form
  const onVerifyPress = async () => {
    setError('')

    const { error: verifyError } = await signUp.verifications.verifyEmailCode({
      code,
    })

    if (verifyError) {
      setError('Invalid verification code. Please try again.')
      console.log(JSON.stringify(verifyError, null, 2))
      return
    }

    // If the sign-up is complete, finalize the session and redirect
    if (signUp.status === 'complete') {
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          // Handle any pending session tasks first
          if (session?.currentTask) {
            console.log(session.currentTask)
            return
          }

          const url = decorateUrl('/')
          if (url.startsWith('http')) {
            window.location.href = url
          } else {
            router.replace(url as Href)
          }
        },
      })
    } else {
      // Status is not complete yet — surface why for debugging
      setError('Could not complete sign-up. Please try again.')
      console.error(JSON.stringify(signUp, null, 2))
    }
  }

  if (pendingVerification) {
    return (
      <View style={styles.verificationContainer}>
        <Text style={styles.verificationTitle}>Verify your email</Text>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => setError('')}>
              <Ionicons name="close" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>
        ) : null}

        <TextInput
          style={[styles.verificationInput, error ? styles.errorInput : null]}
          value={code}
          placeholder="Enter your verification code"
          placeholderTextColor="#9A8478"
          keyboardType="numeric"
          onChangeText={(code) => setCode(code)}
        />

        <TouchableOpacity
          onPress={onVerifyPress}
          style={[styles.button, isLoading ? { opacity: 0.6 } : null]}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Verify</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={30}
    >
      <View style={styles.container}>
          <Image
            source={require('@/assets/images/revenue-i2.png')}
            style={styles.illustration}
            contentFit="contain"
          />

          <Text style={styles.title}>Create Account</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => setError('')}>
                <Ionicons name="close" size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
          ) : null}

          <TextInput
            style={[styles.input, error ? styles.errorInput : null]}
            autoCapitalize="none"
            value={emailAddress}
            placeholderTextColor="#9A8478"
            placeholder="Enter email"
            keyboardType="email-address"
            onChangeText={(email) => setEmailAddress(email)}
          />

          <TextInput
            style={[styles.input, error ? styles.errorInput : null]}
            value={password}
            placeholder="Enter password"
            placeholderTextColor="#9A8478"
            secureTextEntry={true}
            onChangeText={(password) => setPassword(password)}
          />

          <TouchableOpacity
            style={[styles.button, isLoading ? { opacity: 0.6 } : null]}
            onPress={onSignUpPress}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Sign Up</Text>
          </TouchableOpacity>

          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-in')}>
              <Text style={styles.linkText}>Sign in</Text>
            </TouchableOpacity>
          </View>

          {/* Required for sign-up: Clerk's bot protection is enabled by default */}
          <View nativeID="clerk-captcha" />
      </View>
    </KeyboardAwareScrollView>
  )
}
