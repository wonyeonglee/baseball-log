import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// GET /api/games/today - 오늘의 전체 경기
router.get('/today', async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const games = await prisma.game.findMany({
      where: {
        date: { gte: today, lt: tomorrow }
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: { date: 'asc' }
    })
    res.json(games)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch games' })
  }
})

// GET /api/games/:id - 경기 상세
router.get('/:id', async (req, res) => {
  try {
    const game = await prisma.game.findUnique({
      where: { id: req.params.id },
      include: {
        homeTeam: true,
        awayTeam: true,
        events: true,
        summary: true,
      }
    })
    if (!game) return res.status(404).json({ error: 'Game not found' })
    res.json(game)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch game' })
  }
})

// GET /api/games/:id/lineup - 선발 라인업
router.get('/:id/lineup', async (req, res) => {
  try {
    const lineups = await prisma.lineup.findMany({
      where: { gameId: req.params.id },
      include: { team: true },
      orderBy: { battingOrder: 'asc' }
    })
    res.json(lineups)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lineup' })
  }
})

export default router
