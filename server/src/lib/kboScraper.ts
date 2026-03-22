import axios from 'axios'
import * as cheerio from 'cheerio'

export interface ScrapedGame {
  id: string
  awayTeam: string
  homeTeam: string
  awayScore: number | null
  homeScore: number | null
  stadium: string
  startTime: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED'
}

export async function fetchTodayGames(dateStr?: string): Promise<ScrapedGame[]> {
  const now = new Date()
  const date =
    dateStr ??
    `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`

  const { data } = await axios.get(
    'https://www.koreabaseball.com/Schedule/Schedule.aspx',
    {
      params: { date },
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9',
        Referer: 'https://www.koreabaseball.com/',
      },
      timeout: 10000,
    }
  )

  const $ = cheerio.load(data)
  const games: ScrapedGame[] = []

  $('#tblScheduleList tbody tr').each((_, row) => {
    const tds = $(row).find('td')
    if (tds.length < 6) return

    const startTime = $(tds[0]).text().trim()
    const awayTeam = $(tds[1]).find('em').text().trim()
    const awayScoreText = $(tds[2]).text().trim()
    const homeScoreText = $(tds[3]).text().trim()
    const homeTeam = $(tds[4]).find('em').text().trim()
    const stadium = $(tds[5]).text().trim()
    const statusText = $(tds[6])?.text().trim() ?? ''

    if (!awayTeam || !homeTeam) return

    const awayScore = parseInt(awayScoreText, 10)
    const homeScore = parseInt(homeScoreText, 10)
    const hasScore = !isNaN(awayScore) && !isNaN(homeScore)

    let status: ScrapedGame['status'] = 'SCHEDULED'
    if (statusText.includes('취소') || statusText.includes('우천')) {
      status = 'CANCELLED'
    } else if (statusText.includes('종료') || hasScore) {
      status = 'FINISHED'
    } else if (statusText.includes('경기중') || statusText.includes('진행')) {
      status = 'IN_PROGRESS'
    }

    games.push({
      id: `${date}-${awayTeam}-${homeTeam}`,
      awayTeam,
      homeTeam,
      awayScore: hasScore ? awayScore : null,
      homeScore: hasScore ? homeScore : null,
      stadium,
      startTime,
      status,
    })
  })

  return games
}
