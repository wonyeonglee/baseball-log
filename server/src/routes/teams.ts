import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

// GET /api/teams - KBO 10개 구단 목록
router.get('/', async (req, res) => {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { name: 'asc' }
    })
    res.json(teams)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch teams' })
  }
})

// GET /api/teams/:id - 팀 상세 (최근 10경기 포함)
router.get('/:id', async (req, res) => {
  try {
    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
    })
    if (!team) return res.status(404).json({ error: 'Team not found' })

    const recentGames = await prisma.game.findMany({
      where: {
        OR: [{ homeTeamId: team.id }, { awayTeamId: team.id }],
        status: { not: 'SCHEDULED' },
      },
      include: { homeTeam: true, awayTeam: true },
      orderBy: { date: 'desc' },
      take: 10,
    })

    res.json({ ...team, recentGames })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team' })
  }
})

export default router
