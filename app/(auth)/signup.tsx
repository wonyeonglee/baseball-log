import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import axios from 'axios'
import { API_URL } from '@/constants/api'
import { useAuthStore } from '@/store/useAuthStore'

export default function SignupScreen() {
  const { tempToken, nickname: kakaoNickname, profileImage } = useLocalSearchParams<{
    tempToken: string
    nickname: string
    profileImage: string
  }>()

  const [nickname, setNickname] = useState(kakaoNickname ?? '')
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)

  const setAuth = useAuthStore((s) => s.setAuth)
  const router = useRouter()

  const isValid = nickname.trim().length >= 2 && agreed

  const handleSignup = async () => {
    if (!isValid) return
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, {
        tempToken,
        nickname: nickname.trim(),
      })
      setAuth(res.data.token, res.data.user)
    } catch (e) {
      Alert.alert('회원가입 실패', '다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* 헤더 */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
        </View>

        {/* 타이틀 */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>프로필 설정</Text>
          <Text style={styles.subtitle}>서비스에서 사용할 정보를 입력해주세요</Text>
        </View>

        {/* 프로필 이미지 */}
        <View style={styles.avatarSection}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarFallbackText}>
                {nickname.charAt(0) || '?'}
              </Text>
            </View>
          )}
          <Text style={styles.avatarCaption}>카카오 프로필</Text>
        </View>

        {/* 닉네임 입력 */}
        <View style={styles.fieldSection}>
          <Text style={styles.label}>닉네임</Text>
          <TextInput
            style={styles.input}
            value={nickname}
            onChangeText={setNickname}
            placeholder="닉네임을 입력해주세요"
            placeholderTextColor="#bbb"
            maxLength={20}
            returnKeyType="done"
          />
          <Text style={styles.inputHint}>
            {nickname.trim().length < 2
              ? '2자 이상 입력해주세요'
              : `${nickname.trim().length}자`}
          </Text>
        </View>

        {/* 약관 동의 */}
        <Pressable style={styles.agreeRow} onPress={() => setAgreed((v) => !v)}>
          <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
            {agreed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.agreeText}>
            <Text style={styles.agreeRequired}>[필수] </Text>
            서비스 이용약관 및 개인정보 처리방침에 동의합니다
          </Text>
        </Pressable>

        {/* 가입 버튼 */}
        <Pressable
          style={[styles.submitButton, !isValid && styles.submitButtonDisabled]}
          onPress={handleSignup}
          disabled={!isValid || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>시작하기</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 60,
    marginBottom: 8,
  },
  backIcon: {
    fontSize: 22,
    color: '#333',
  },
  titleSection: {
    marginTop: 16,
    marginBottom: 36,
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 36,
    gap: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#eee',
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FEE500',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3A1D1D',
  },
  avatarCaption: {
    fontSize: 12,
    color: '#aaa',
  },
  fieldSection: {
    marginBottom: 28,
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#FAFAFA',
  },
  inputHint: {
    fontSize: 12,
    color: '#bbb',
    textAlign: 'right',
  },
  agreeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 32,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: '#FEE500',
    borderColor: '#FEE500',
  },
  checkmark: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#3A1D1D',
  },
  agreeText: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  agreeRequired: {
    color: '#E85454',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#111',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#D0D0D0',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
})
