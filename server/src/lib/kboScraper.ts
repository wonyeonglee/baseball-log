import axios from 'axios'

export interface ScrapedGame {
  id: string
  gameId: string  // KBO 게임ID (e.g. 20260322HTOB0)
  srId: string    // 시리즈ID (0=정규, 1=시범)
  awayTeam: string
  homeTeam: string
  awayScore: number | null
  homeScore: number | null
  stadium: string
  startTime: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED'
}

// KBO 팀명 → 팀 코드 매핑
const TEAM_CODE: Record<string, string> = {
  KIA: 'HT', 삼성: 'SS', LG: 'LG', 두산: 'OB',
  KT: 'KT', SSG: 'SK', 롯데: 'LT', 한화: 'HH',
  NC: 'NC', 키움: 'WO',
}

const KBO_API = 'https://www.koreabaseball.com/ws/Schedule.asmx/GetScheduleList'

const HEADERS = {
  'Content-Type': 'application/x-www-form-urlencoded',
  'Referer': 'https://www.koreabaseball.com/Schedule/Schedule.aspx',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').trim()
}

function parseTeamsAndScore(text: string): {
  awayTeam: string
  homeTeam: string
  awayScore: number | null
  homeScore: number | null
  status: ScrapedGame['status']
} {
  // 점수 포함: "KIA0vs0두산" or "LG3vs5KT"
  const scored = text.match(/^(.+?)(\d+)vs(\d+)(.+)$/)
  if (scored) {
    return {
      awayTeam: scored[1].trim(),
      homeTeam: scored[4].trim(),
      awayScore: parseInt(scored[2], 10),
      homeScore: parseInt(scored[3], 10),
      status: 'FINISHED',
    }
  }

  // 점수 없음: "KIAvs두산"
  const plain = text.match(/^(.+)vs(.+)$/)
  if (plain) {
    return {
      awayTeam: plain[1].trim(),
      homeTeam: plain[2].trim(),
      awayScore: null,
      homeScore: null,
      status: 'SCHEDULED',
    }
  }

  return { awayTeam: text, homeTeam: '', awayScore: null, homeScore: null, status: 'SCHEDULED' }
}

async function fetchGamesForSeries(
  seasonId: string,
  gameMonth: string,
  srIdList: string,
  targetDay: string
): Promise<ScrapedGame[]> {
  const params = new URLSearchParams({ leId: '1', srIdList, seasonId, gameMonth, teamId: '' })

  const { data } = await axios.post(KBO_API, params.toString(), {
    headers: HEADERS,
    timeout: 10000,
  })

  const games: ScrapedGame[] = []
  let currentDate = ''

  for (const row of data.rows ?? []) {
    const cells: string[] = row.row.map((c: { Text: string }) => stripHtml(c.Text))
    const hasDateCell = !!row.row[0]?.RowSpan

    // 날짜 셀이 있으면 갱신 (RowSpan으로 같은 날 여러 경기가 묶여 있음)
    if (hasDateCell) {
      currentDate = cells[0] // e.g. "03.22(일)"
    }

    // 오늘 날짜 필터 (e.g. "03.22")
    if (!currentDate.startsWith(`${gameMonth}.${targetDay}`)) continue

    // 날짜 셀 유무에 따라 인덱스 분기
    // 날짜 있음: [date, time, match, relay, highlight, tv, radio, stadium, note]
    // 날짜 없음: [time, match, relay, highlight, tv, radio, stadium, note]
    const offset = hasDateCell ? 1 : 0
    const timeText = cells[offset] ?? ''
    const matchText = cells[offset + 1] ?? ''
    const stadiumText = cells[offset + 6] ?? ''
    const noteText = cells[offset + 7] ?? ''

    if (!matchText.includes('vs')) continue

    const { awayTeam, homeTeam, awayScore, homeScore, status } = parseTeamsAndScore(matchText)

    let finalStatus = status
    if (noteText.includes('취소') || noteText.includes('우천')) finalStatus = 'CANCELLED'

    const awayCode = TEAM_CODE[awayTeam] ?? awayTeam
    const homeCode = TEAM_CODE[homeTeam] ?? homeTeam
    const gameId = `${seasonId}${gameMonth}${targetDay}${awayCode}${homeCode}0`

    games.push({
      id: `${seasonId}${gameMonth}${targetDay}-${srIdList}-${awayTeam}-${homeTeam}`,
      gameId,
      srId: srIdList,
      awayTeam,
      homeTeam,
      awayScore,
      homeScore,
      stadium: stadiumText,
      startTime: timeText,
      status: finalStatus,
    })
  }

  return games
}

export async function fetchTodayGames(): Promise<ScrapedGame[]> {
  const now = new Date()
  const seasonId = String(now.getFullYear())
  const gameMonth = String(now.getMonth() + 1).padStart(2, '0')
  const targetDay = String(now.getDate()).padStart(2, '0')

  // 정규시즌(0) + 시범경기(1) 동시 조회
  const [regular, preseason] = await Promise.allSettled([
    fetchGamesForSeries(seasonId, gameMonth, '0', targetDay),
    fetchGamesForSeries(seasonId, gameMonth, '1', targetDay),
  ])

  const regularGames = regular.status === 'fulfilled' ? regular.value : []
  const preseasonGames = preseason.status === 'fulfilled' ? preseason.value : []

  return [...regularGames, ...preseasonGames]
}
