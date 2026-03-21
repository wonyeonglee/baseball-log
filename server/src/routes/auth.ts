import { Router } from 'express'
import axios from 'axios'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'

const router = Router()

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-in-production'

// POST /api/auth/kakao
// 카카오 인가 코드 → 신규/기존 유저 분기
router.post('/kakao', async (req, res) => {
  const { code, redirectUri } = req.body

  if (!code || !redirectUri) {
    return res.status(400).json({ error: 'code와 redirectUri가 필요합니다.' })
  }

  try {
    // 1. 카카오 액세스 토큰 발급
    const tokenRes = await axios.post(
      'https://kauth.kakao.com/oauth/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.KAKAO_REST_API_KEY ?? '',
        redirect_uri: redirectUri,
        code,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    )

    const kakaoAccessToken: string = tokenRes.data.access_token

    // 2. 카카오 유저 정보 조회
    const userRes = await axios.get('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${kakaoAccessToken}` },
    })

    const kakaoId = String(userRes.data.id)
    const profile = userRes.data.kakao_account?.profile
    const nickname: string = profile?.nickname ?? '야구팬'
    const profileImage: string | null = profile?.profile_image_url ?? null
    const thumbnailImage: string | null = profile?.thumbnail_image_url ?? null
    const email: string | null = userRes.data.kakao_account?.email ?? null

    // 3. 기존 유저 조회
    const existingUser = await prisma.user.findUnique({ where: { kakaoId } })

    if (existingUser) {
      const token = jwt.sign({ userId: existingUser.id }, JWT_SECRET, { expiresIn: '30d' })
      return res.json({
        token,
        user: {
          id: existingUser.id,
          nickname: existingUser.nickname,
          profileImage: existingUser.profileImage,
          favoriteTeamId: existingUser.favoriteTeamId,
        },
      })
    }

    // 4. 신규 유저 → 임시 토큰 발급 (10분 유효)
    const tempToken = jwt.sign(
      { kakaoId, nickname, profileImage, thumbnailImage, email },
      JWT_SECRET,
      { expiresIn: '10m' }
    )

    return res.json({
      isNewUser: true,
      tempToken,
      nickname,
      profileImage,
    })
  } catch (error) {
    console.error('[POST /api/auth/kakao]', error)
    return res.status(500).json({ error: '카카오 인증에 실패했습니다.' })
  }
})

// POST /api/auth/register
// 신규 유저 회원가입 완료
router.post('/register', async (req, res) => {
  const { tempToken, nickname } = req.body

  if (!tempToken || !nickname?.trim()) {
    return res.status(400).json({ error: 'tempToken과 nickname이 필요합니다.' })
  }

  try {
    const payload = jwt.verify(tempToken, JWT_SECRET) as {
      kakaoId: string
      nickname: string
      profileImage: string | null
      thumbnailImage: string | null
      email: string | null
    }

    // 중복 가입 방지
    const existing = await prisma.user.findUnique({ where: { kakaoId: payload.kakaoId } })
    if (existing) {
      const token = jwt.sign({ userId: existing.id }, JWT_SECRET, { expiresIn: '30d' })
      return res.json({
        token,
        user: {
          id: existing.id,
          nickname: existing.nickname,
          profileImage: existing.profileImage,
          favoriteTeamId: existing.favoriteTeamId,
        },
      })
    }

    const user = await prisma.user.create({
      data: {
        kakaoId: payload.kakaoId,
        nickname: nickname.trim(),
        profileImage: payload.profileImage,
        thumbnailImage: payload.thumbnailImage,
        email: payload.email,
      },
    })

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' })

    return res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        profileImage: user.profileImage,
        favoriteTeamId: user.favoriteTeamId,
      },
    })
  } catch (error) {
    if ((error as any).name === 'TokenExpiredError') {
      return res.status(401).json({ error: '인증이 만료됐습니다. 다시 로그인해주세요.' })
    }
    console.error('[POST /api/auth/register]', error)
    return res.status(500).json({ error: '회원가입에 실패했습니다.' })
  }
})

export default router
