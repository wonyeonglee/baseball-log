import axios from 'axios'

const LINEUP_API = 'https://www.koreabaseball.com/ws/Schedule.asmx/GetLineUpAnalysis'
const BOXSCORE_API = 'https://www.koreabaseball.com/ws/Schedule.asmx/GetBoxScore'

const HEADERS = {
  'Content-Type': 'application/x-www-form-urlencoded',
  'Referer': 'https://www.koreabaseball.com/Schedule/GameCenter/Preview/LineUp.aspx',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
}

export interface LineupPlayer {
  order: number
  position: string
  name: string
  avg: string
}

export interface GameLineup {
  isConfirmed: boolean
  awayTeam: { name: string; startingPitcher: string | null; lineup: LineupPlayer[] }
  homeTeam: { name: string; startingPitcher: string | null; lineup: LineupPlayer[] }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '').trim()
}

function parseLineupRows(jsonStr: string): LineupPlayer[] {
  const parsed = JSON.parse(jsonStr)
  return (parsed.rows ?? []).map((row: { row: { Text: string }[] }) => {
    const cells = row.row.map((c) => stripHtml(c.Text))
    const avg = cells[3] === '0.00' ? '-' : (cells[3] ?? '-')
    return {
      order: parseInt(cells[0], 10),
      position: cells[1] ?? '',
      name: cells[2] ?? '',
      avg,
    }
  })
}

// BoxScore에서 선발투수 이름 추출
// table[3] = 첫 번째 팀(홈) 투수, table[4] = 두 번째 팀(원정) 투수
async function fetchStartingPitchers(
  gameId: string,
  srId: string,
  seasonId: string
): Promise<{ homePitcher: string | null; awayPitcher: string | null }> {
  try {
    const params = new URLSearchParams({ leId: '1', srId, seasonId, gameId })
    const { data } = await axios.post(BOXSCORE_API, params.toString(), {
      headers: { ...HEADERS, Referer: 'https://www.koreabaseball.com/Schedule/GameCenter/Main.aspx' },
      timeout: 10000,
    })

    const tables: { rows: { row: { Text: string }[] }[] }[] = data.tables ?? []

    const findStarter = (tableIdx: number): string | null => {
      const table = tables[tableIdx]
      if (!table) return null
      for (const row of table.rows) {
        const cells = row.row.map((c) => stripHtml(c.Text))
        if (cells[1] === '선발') {
          const name = cells[0]
          // 숫자만 있으면 선수ID로 처리 (이름 미제공)
          return /^\d+$/.test(name) ? null : name
        }
      }
      return null
    }

    return {
      homePitcher: findStarter(3),
      awayPitcher: findStarter(4),
    }
  } catch {
    return { homePitcher: null, awayPitcher: null }
  }
}

export async function fetchGameLineup(
  gameId: string,
  srId: string,
  seasonId: string
): Promise<GameLineup> {
  const params = new URLSearchParams({ leId: '1', srId, seasonId, gameId })

  const [lineupRes, pitchers] = await Promise.all([
    axios.post(LINEUP_API, params.toString(), { headers: HEADERS, timeout: 10000 }),
    fetchStartingPitchers(gameId, srId, seasonId),
  ])

  const data = lineupRes.data
  const isConfirmed = data[0]?.[0]?.LINEUP_CK === true

  // data[1] = 홈팀 정보, data[2] = 원정팀 정보
  // data[3] = 홈팀 라인업, data[4] = 원정팀 라인업
  const homeTeamName: string = data[1]?.[0]?.T_NM ?? ''
  const awayTeamName: string = data[2]?.[0]?.T_NM ?? ''
  const homeLineup = parseLineupRows(data[3][0])
  const awayLineup = parseLineupRows(data[4][0])

  return {
    isConfirmed,
    awayTeam: { name: awayTeamName, startingPitcher: pitchers.awayPitcher, lineup: awayLineup },
    homeTeam: { name: homeTeamName, startingPitcher: pitchers.homePitcher, lineup: homeLineup },
  }
}
