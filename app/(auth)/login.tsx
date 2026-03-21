import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import * as Linking from 'expo-linking'
import { useRouter } from 'expo-router'
import axios from 'axios'
import { API_URL } from '@/constants/api'
import { KAKAO_REST_API_KEY } from '@/constants/kakao'
import { useAuthStore } from '@/store/useAuthStore'

WebBrowser.maybeCompleteAuthSession()

export default function LoginScreen() {
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const router = useRouter()

  const handleKakaoLogin = async () => {
    setLoading(true)
    try {
      const redirectUri = Linking.createURL('auth/callback')

      const kakaoAuthUrl =
        `https://kauth.kakao.com/oauth/authorize` +
        `?client_id=${KAKAO_REST_API_KEY}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&response_type=code`

      const result = await WebBrowser.openAuthSessionAsync(kakaoAuthUrl, redirectUri)

      if (result.type !== 'success') return

      const parsed = Linking.parse(result.url)
      const code = parsed.queryParams?.code as string | undefined

      if (!code) {
        Alert.alert('로그인 실패', '인증 코드를 받지 못했습니다.')
        return
      }

      const res = await axios.post(`${API_URL}/api/auth/kakao`, {
        code,
        redirectUri,
      })

      if (res.data.isNewUser) {
        router.push({
          pathname: '/(auth)/signup',
          params: {
            tempToken: res.data.tempToken,
            nickname: res.data.nickname ?? '',
            profileImage: res.data.profileImage ?? '',
          },
        })
      } else {
        setAuth(res.data.token, res.data.user)
      }
    } catch (e) {
      Alert.alert('로그인 실패', '다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>⚾</Text>
        <Text style={styles.title}>야구 직관 일지</Text>
        <Text style={styles.subtitle}>직관한 경기를 기록하고{'\n'}추억을 쌓아보세요</Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.kakaoButton, pressed && styles.kakaoButtonPressed]}
          onPress={handleKakaoLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#3A1D1D" />
          ) : (
            <>
              <Text style={styles.kakaoIcon}>💬</Text>
              <Text style={styles.kakaoText}>카카오로 시작하기</Text>
            </>
          )}
        </Pressable>
        <Text style={styles.terms}>
          로그인 시 서비스 이용약관 및 개인정보 처리방침에 동의합니다
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emoji: {
    fontSize: 72,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    gap: 16,
    alignItems: 'center',
  },
  kakaoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE500',
    borderRadius: 12,
    width: '100%',
    paddingVertical: 16,
    gap: 8,
  },
  kakaoButtonPressed: {
    opacity: 0.85,
  },
  kakaoIcon: {
    fontSize: 20,
  },
  kakaoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3A1D1D',
  },
  terms: {
    fontSize: 11,
    color: '#aaa',
    textAlign: 'center',
  },
})
