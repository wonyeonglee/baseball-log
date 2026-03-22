import { Router } from 'express'
import { fetchStandings } from '../lib/kboStandingsScraper'

const router = Router()

// GET /api/standings
router.get('/', async (req, res) => {
  try {
    const standings = await fetchStandings()
    res.json(standings)
  } catch (error) {
    console.error('Standings scraping error:', error)
    res.status(500).json({ error: 'Failed to fetch standings' })
  }
})

export default router
