import axios from 'axios'
import * as cheerio from 'cheerio'

const STANDINGS_URL = 'https://www.koreabaseball.com/Record/TeamRank/TeamRankDaily.aspx'

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Referer': 'https://www.koreabaseball.com/',
}

export interface TeamStanding {
  rank: number
  team: string
  games: number
  wins: number
  losses: number
  draws: number
  winRate: string
  gamesBehind: string
  streak: string
}

export async function fetchStandings(): Promise<TeamStanding[]> {
  const { data } = await axios.get(STANDINGS_URL, { headers: HEADERS, timeout: 10000 })

  const $ = cheerio.load(data)
  const standings: TeamStanding[] = []

  $('table[summary*="순위"]').first().find('tbody tr').each((_, row) => {
    const cells = $(row).find('td').map((_, td) => $(td).text().trim()).get()
    if (cells.length < 8) return

    standings.push({
      rank: parseInt(cells[0], 10) || 0,
      team: cells[1],
      games: parseInt(cells[2], 10) || 0,
      wins: parseInt(cells[3], 10) || 0,
      losses: parseInt(cells[4], 10) || 0,
      draws: parseInt(cells[5], 10) || 0,
      winRate: cells[6],
      gamesBehind: cells[7],
      streak: cells[9] ?? '-',
    })
  })

  if (standings.length === 0) {
    throw new Error('No standings data found in HTML')
  }

  return standings
}
