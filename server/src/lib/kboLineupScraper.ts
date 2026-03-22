import axios from 'axios'

const LINEUP_API = 'https://www.koreabaseball.com/ws/Schedule.asmx/GetLineUpAnalysis'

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
  awayTeam: { name: string; lineup: LineupPlayer[] }
  homeTeam: { name: string; lineup: LineupPlayer[] }
}

function parseLineupRows(jsonStr: string): LineupPlayer[] {
  const parsed = JSON.parse(jsonStr)
  return (parsed.rows ?? []).map((row: { row: { Text: string }[] }) => {
    const cells = row.row.map((c) => c.Text.replace(/<[^>]+>/g, '').trim())
    return {
      order: parseInt(cells[0], 10),
      position: cells[1] ?? '',
      name: cells[2] ?? '',
      avg: cells[3] ?? '',
    }
  })
}

export async function fetchGameLineup(
  gameId: string,
  srId: string,
  seasonId: string
): Promise<GameLineup> {
  const params = new URLSearchParams({ leId: '1', srId, seasonId, gameId })

  const { data } = await axios.post(LINEUP_API, params.toString(), {
    headers: HEADERS,
    timeout: 10000,
  })

  const isConfirmed = data[0]?.[0]?.LINEUP_CK === true

  // data[1], data[2]: 팀 정보 (이름, 엠블럼 등)
  // data[3]: 첫 번째 팀 라인업 JSON string
  // data[4]: 두 번째 팀 라인업 JSON string
  const firstTeamName: string = data[1]?.[0]?.T_NM ?? ''
  const secondTeamName: string = data[2]?.[0]?.T_NM ?? ''
  const firstLineup = parseLineupRows(data[3][0])
  const secondLineup = parseLineupRows(data[4][0])

  // gameId 형식: YYYYMMDD{AWAY_CODE}{HOME_CODE}0
  // data[1]이 홈팀, data[2]가 원정팀
  return {
    isConfirmed,
    awayTeam: { name: secondTeamName, lineup: secondLineup },
    homeTeam: { name: firstTeamName, lineup: firstLineup },
  }
}
