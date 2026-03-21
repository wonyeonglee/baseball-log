import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// GET /api/diary - 직관 일지 목록
router.get('/', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1
    const limit = Number(req.query.limit) || 10

    const [entries, total] = await Promise.all([
      prisma.diaryEntry.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          game: { include: { homeTeam: true, awayTeam: true } },
          photos: true,
          foods: true,
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.diaryEntry.count()
    ])

    res.json({ entries, total, page, totalPages: Math.ceil(total / limit) })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch diary entries' })
  }
})

// POST /api/diary - 직관 일지 생성
router.post('/', async (req, res) => {
  try {
    const { gameId, teamId, result, seatArea, seatDetail, companions, moodTags, memo } = req.body

    const entry = await prisma.diaryEntry.create({
      data: { gameId, teamId, result, seatArea, seatDetail, companions, moodTags, memo }
    })
    res.status(201).json(entry)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create diary entry' })
  }
})

// GET /api/diary/stats - 직관 통계
router.get('/stats', async (req, res) => {
  try {
    const entries = await prisma.diaryEntry.findMany({
      include: { game: { include: { homeTeam: true, awayTeam: true } } }
    })

    const total = entries.length
    const wins = entries.filter(e => e.result === 'WIN').length
    const loses = entries.filter(e => e.result === 'LOSE').length
    const draws = entries.filter(e => e.result === 'DRAW').length

    res.json({
      total,
      wins,
      loses,
      draws,
      winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router
