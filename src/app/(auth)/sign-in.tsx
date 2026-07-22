import { styles } from '@/assets/styles/auth.styles'
import { COLORS } from '@/constants/colors'
import { useSignIn } from '@clerk/expo'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { type Href, Link, useRouter } from 'expo-router'
import { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'

export default function Page() {
  const { signIn, fetchStatus } = useSignIn()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [needsCode, setNeedsCode] = useState(false)
  const [error, setError] = useState('')

  const isLoading = fetchStatus === 'fetching'

  // Redirect to the home page once the sign-in is fully complete
  const finish = async () => {
    await signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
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
  }

  // Handle the submission of the sign-in form
  const onSignInPress = async () => {
    setError('')

    // Start the sign-in with email + password (new @clerk/expo API)
    const { error: signInError } = await signIn.password({
      emailAddress,
      password,
    })

    if (signInError) {
      if (signInError.code === 'form_password_incorrect') {
        setError('Password is incorrect. Please try again.')
      } else {
        setError(signInError.longMessage ?? 'An error occurred. Please try again.')
      }
      console.log(JSON.stringify(signInError, null, 2))
      return
    }

    if (signIn.status === 'complete') {
      await finish()
    } else if (
      signIn.status === 'needs_second_factor' ||
      signIn.status === 'needs_client_trust'
    ) {
      // MFA is enabled — send a code by email and show the code form
      const emailFactor = signIn.supportedSecondFactors?.find(
        (factor) => factor.strategy === 'email_code',
      )
      if (emailFactor) {
        await signIn.mfa.sendEmailCode()
        setNeedsCode(true)
      } else {
        setError('Additional verification is required to sign in.')
        console.error(JSON.stringify(signIn, null, 2))
      }
    } else {
      setError('Could not complete sign-in. Please try again.')
      console.error(JSON.stringify(signIn, null, 2))
    }
  }

  // Handle submission of the MFA code form
  const onVerifyPress = async () => {
    setError('')

    const { error: verifyError } = await signIn.mfa.verifyEmailCode({ code })
    if (verifyError) {
      setError('Invalid verification code. Please try again.')
      console.log(JSON.stringify(verifyError, null, 2))
      return
    }

    if (signIn.status === 'complete') {
      await finish()
    } else {
      setError('Could not complete sign-in. Please try again.')
      console.error(JSON.stringify(signIn, null, 2))
    }
  }

  if (needsCode) {
    return (
      <View style={styles.verificationContainer}>
        <Text style={styles.verificationTitle}>Verify your account</Text>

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
            source={require('@/assets/images/revenue-i4.png')}
            style={styles.illustration}
            contentFit="contain"
          />
          <Text style={styles.title}>Welcome Back</Text>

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
            placeholder="Enter email"
            placeholderTextColor="#9A8478"
            keyboardType="email-address"
            onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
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
            onPress={onSignInPress}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>Don&apos;t have an account?</Text>

            <Link href="/sign-up" asChild>
              <TouchableOpacity>
                <Text style={styles.linkText}>Sign up</Text>
              </TouchableOpacity>
            </Link>
        </View>
      </View>
    </KeyboardAwareScrollView>
  )
}
