import { Router } from 'express'
import { fetchTodayGames } from '../lib/kboScraper'
import { fetchGameLineup } from '../lib/kboLineupScraper'

const router = Router()

// GET /api/games/today - 오늘의 전체 경기 (KBO 스크래핑)
router.get('/today', async (req, res) => {
  try {
    const games = await fetchTodayGames()
    res.json(games)
  } catch (error) {
    console.error('KBO scraping error:', error)
    res.status(500).json({ error: "Failed to fetch today's games" })
  }
})

// GET /api/games/:gameId/lineup?srId=1&seasonId=2026
router.get('/:gameId/lineup', async (req, res) => {
  try {
    const { gameId } = req.params
    const srId = (req.query.srId as string) ?? '0'
    const seasonId = (req.query.seasonId as string) ?? String(new Date().getFullYear())
    const lineup = await fetchGameLineup(gameId, srId, seasonId)
    res.json(lineup)
  } catch (error) {
    console.error('Lineup scraping error:', error)
    res.status(500).json({ error: 'Failed to fetch lineup' })
  }
})

export default router
