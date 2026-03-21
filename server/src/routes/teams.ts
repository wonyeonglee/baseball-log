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

export default router
