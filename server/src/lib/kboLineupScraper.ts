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

const PLAYER_DETAIL_URL = 'https://www.koreabaseball.com/Record/Player/PitcherDetail/Basic.aspx'

// 선수ID로 이름 조회 (외국인 선수 등 BoxScore에 ID로 저장된 경우)
async function fetchPlayerName(playerId: string): Promise<string | null> {
  try {
    const { data } = await axios.get(`${PLAYER_DETAIL_URL}?playerId=${playerId}`, {
      headers: HEADERS,
      timeout: 5000,
    })
    const match = (data as string).match(/lblName[^>]*>([^<]+)</)
    return match?.[1]?.trim() ?? null
  } catch {
    return null
  }
}

// BoxScore에서 선발투수 이름 추출
// table[3] = 원정팀 투수, table[4] = 홈팀 투수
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

    const findStarterId = (tableIdx: number): string | null => {
      const table = tables[tableIdx]
      if (!table) return null
      for (const row of table.rows) {
        const cells = row.row.map((c) => stripHtml(c.Text))
        if (cells[1] === '선발') return cells[0]
      }
      return null
    }

    const awayRaw = findStarterId(3) // table[3] = 원정팀
    const homeRaw = findStarterId(4) // table[4] = 홈팀

    const resolveId = async (raw: string | null) => {
      if (!raw) return null
      if (/^\d+$/.test(raw)) return fetchPlayerName(raw)
      return raw
    }

    const [awayPitcher, homePitcher] = await Promise.all([
      resolveId(awayRaw),
      resolveId(homeRaw),
    ])

    return { homePitcher, awayPitcher }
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
