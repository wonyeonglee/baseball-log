import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import axios from 'axios'
import { useRouter } from 'expo-router'
import { API_URL } from '@/constants/api'
import { Team, useTeamStore } from '@/store/useTeamStore'
import TeamLogo from '@/components/TeamLogo'

interface Game {
  id: string
  gameId: string
  srId: string
  awayTeam: string
  homeTeam: string
  awayScore: number | null
  homeScore: number | null
  stadium: string
  startTime: string
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED'
}

interface TeamStanding {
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

const STATUS_LABEL: Record<Game['status'], string> = {
  SCHEDULED: '경기 예정',
  IN_PROGRESS: '경기 중',
  FINISHED: '종료',
  CANCELLED: '취소',
}

// ─── 팀 선택 화면 ───────────────────────────────────────────────────────────────

function TeamSelectScreen({
  onSelect,
}: {
  onSelect: (team: Team) => void
}) {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { selectedTeam } = useTeamStore()

  useEffect(() => {
    axios
      .get<Team[]>(`${API_URL}/api/teams`)
      .then((res) => setTeams(res.data))
      .catch(() => setError('팀 목록을 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#888" />
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>마이팀</Text>
      <Text style={styles.subtitle}>응원하는 팀을 선택해주세요</Text>

      <FlatList
        data={teams}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const isSelected = selectedTeam?.id === item.id
          return (
            <Pressable
              style={[styles.card, { backgroundColor: item.color }, isSelected && styles.cardSelected]}
              onPress={() => onSelect(item)}
            >
              {isSelected && <Text style={styles.check}>✓</Text>}
              <TeamLogo logoUrl={item.logoUrl} shortName={item.shortName} color={item.color} size={52} />
              <View style={styles.cardText}>
                <Text style={styles.teamName}>{item.name}</Text>
                <Text style={styles.city}>{item.city}</Text>
              </View>
            </Pressable>
          )
        }}
      />
    </View>
  )
}

// ─── 마이팀 대시보드 ─────────────────────────────────────────────────────────────

function TeamDashboard({
  team,
  onChangeTeam,
}: {
  team: Team
  onChangeTeam: () => void
}) {
  const router = useRouter()
  const [myGame, setMyGame] = useState<Game | null | undefined>(undefined)
  const [standings, setStandings] = useState<TeamStanding[]>([])
  const [standingsError, setStandingsError] = useState(false)

  const loadData = useCallback(async () => {
    // 오늘의 경기 (필터: 마이팀)
    axios.get<Game[]>(`${API_URL}/api/games/today`).then((res) => {
      const found = res.data.find(
        (g) => g.awayTeam === team.shortName || g.homeTeam === team.shortName
      )
      setMyGame(found ?? null)
    }).catch(() => setMyGame(null))

    // 팀 순위
    axios.get<TeamStanding[]>(`${API_URL}/api/standings`).then((res) => {
      setStandings(res.data)
    }).catch(() => setStandingsError(true))
  }, [team.shortName])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleLineup = (game: Game) => {
    const seasonId = game.gameId.slice(0, 4)
    router.push({
      pathname: '/game/[gameId]',
      params: { gameId: game.gameId, srId: game.srId, seasonId, awayTeam: game.awayTeam, homeTeam: game.homeTeam, myTeam: team.shortName },
    })
  }

  const myStanding = standings.find((s) => s.team === team.shortName)

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.dashboardContent}>
      {/* 팀 헤더 */}
      <View style={[styles.teamHeader, { backgroundColor: team.color }]}>
        <TeamLogo logoUrl={team.logoUrl} shortName={team.shortName} color={team.color} size={64} />
        <View style={styles.teamHeaderText}>
          <Text style={styles.teamHeaderName}>{team.name}</Text>
          <Text style={styles.teamHeaderCity}>{team.city}</Text>
        </View>
      </View>

      {/* 오늘의 경기 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>오늘의 경기</Text>
        {myGame === undefined ? (
          <View style={styles.cardBox}>
            <ActivityIndicator color="#888" />
          </View>
        ) : myGame === null ? (
          <View style={styles.cardBox}>
            <Text style={styles.emptyText}>오늘 예정된 경기가 없습니다</Text>
          </View>
        ) : (
          <View style={styles.cardBox}>
            <View style={styles.gameMatchup}>
              <Text style={styles.gameTeam}>{myGame.awayTeam}</Text>
              {myGame.status === 'FINISHED' || myGame.status === 'IN_PROGRESS' ? (
                <Text style={styles.gameScore}>{myGame.awayScore} : {myGame.homeScore}</Text>
              ) : (
                <Text style={styles.gameVs}>VS</Text>
              )}
              <Text style={styles.gameTeam}>{myGame.homeTeam}</Text>
            </View>
            <View style={styles.gameMeta}>
              <Text style={styles.gameMetaText}>{myGame.stadium}</Text>
              <Text style={styles.gameMetaText}>
                {myGame.status === 'SCHEDULED' ? myGame.startTime : STATUS_LABEL[myGame.status]}
              </Text>
            </View>
            <Pressable
              style={[styles.lineupButton, { backgroundColor: team.color }]}
              onPress={() => handleLineup(myGame)}
            >
              <Text style={styles.lineupButtonText}>라인업 보기</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* 팀 순위 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>팀 순위</Text>
        {standingsError ? (
          <View style={styles.cardBox}>
            <Text style={styles.emptyText}>순위 정보를 불러오지 못했습니다</Text>
          </View>
        ) : standings.length === 0 ? (
          <View style={styles.cardBox}>
            <ActivityIndicator color="#888" />
          </View>
        ) : (
          <View style={styles.standingsCard}>
            <View style={styles.standingsHeader}>
              <Text style={[styles.standingsCell, styles.rankCell]}>순위</Text>
              <Text style={[styles.standingsCell, styles.teamCell]}>팀</Text>
              <Text style={[styles.standingsCell, styles.numCell]}>경기</Text>
              <Text style={[styles.standingsCell, styles.numCell]}>승</Text>
              <Text style={[styles.standingsCell, styles.numCell]}>패</Text>
              <Text style={[styles.standingsCell, styles.rateCell]}>승률</Text>
              <Text style={[styles.standingsCell, styles.numCell]}>게임차</Text>
            </View>
            {standings.map((s) => {
              const isMyTeam = s.team === team.shortName
              return (
                <View
                  key={s.team}
                  style={[styles.standingsRow, isMyTeam && { backgroundColor: team.color + '22' }]}
                >
                  <Text style={[styles.standingsCell, styles.rankCell, isMyTeam && { color: team.color, fontWeight: '700' }]}>
                    {s.rank}
                  </Text>
                  <Text style={[styles.standingsCell, styles.teamCell, isMyTeam && { color: team.color, fontWeight: '700' }]}>
                    {s.team}
                  </Text>
                  <Text style={[styles.standingsCell, styles.numCell]}>{s.games}</Text>
                  <Text style={[styles.standingsCell, styles.numCell]}>{s.wins}</Text>
                  <Text style={[styles.standingsCell, styles.numCell]}>{s.losses}</Text>
                  <Text style={[styles.standingsCell, styles.rateCell]}>{s.winRate}</Text>
                  <Text style={[styles.standingsCell, styles.numCell]}>{s.gamesBehind}</Text>
                </View>
              )
            })}
            {myStanding && (
              <View style={[styles.myTeamBadge, { backgroundColor: team.color }]}>
                <Text style={styles.myTeamBadgeText}>
                  현재 {myStanding.rank}위 · {myStanding.wins}승 {myStanding.losses}패 {myStanding.draws}무
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 팀 변경 버튼 */}
      <Pressable style={styles.changeTeamButton} onPress={onChangeTeam}>
        <Text style={styles.changeTeamText}>다른 팀으로 변경</Text>
      </Pressable>
    </ScrollView>
  )
}

// ─── 메인 화면 ──────────────────────────────────────────────────────────────────

export default function MyTeamScreen() {
  const { selectedTeam, setSelectedTeam } = useTeamStore()
  const [showSelection, setShowSelection] = useState(false)

  const handleSelectTeam = (team: Team) => {
    setSelectedTeam(team)
    setShowSelection(false)
  }

  if (!selectedTeam || showSelection) {
    return (
      <TeamSelectScreen
        onSelect={handleSelectTeam}
      />
    )
  }

  return (
    <TeamDashboard
      team={selectedTeam}
      onChangeTeam={() => setShowSelection(true)}
    />
  )
}

// ─── 스타일 ──────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 팀 선택
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#111',
    marginBottom: 4,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  grid: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  row: {
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    minHeight: 120,
    justifyContent: 'space-between',
    position: 'relative',
  },
  cardSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  check: {
    position: 'absolute',
    top: 10,
    right: 12,
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  cardText: {
    marginTop: 10,
  },
  teamName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  city: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  errorText: {
    color: '#888',
    fontSize: 15,
  },
  // 대시보드
  dashboardContent: {
    paddingBottom: 32,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  teamHeaderText: {
    flex: 1,
  },
  teamHeaderName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  teamHeaderCity: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
  },
  cardBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    paddingVertical: 8,
  },
  gameMatchup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    width: '100%',
    marginBottom: 8,
  },
  gameTeam: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    flex: 1,
    textAlign: 'center',
  },
  gameScore: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
    minWidth: 70,
    textAlign: 'center',
  },
  gameVs: {
    fontSize: 14,
    fontWeight: '600',
    color: '#bbb',
    minWidth: 50,
    textAlign: 'center',
  },
  gameMeta: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 14,
  },
  gameMetaText: {
    fontSize: 12,
    color: '#888',
  },
  lineupButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  lineupButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // 순위
  standingsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  standingsHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fafafa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  standingsRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  standingsCell: {
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
  },
  rankCell: {
    width: 32,
    fontWeight: '600',
  },
  teamCell: {
    flex: 1,
    textAlign: 'left',
    paddingLeft: 4,
  },
  numCell: {
    width: 36,
  },
  rateCell: {
    width: 48,
  },
  myTeamBadge: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  myTeamBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  // 팀 변경
  changeTeamButton: {
    margin: 16,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  changeTeamText: {
    fontSize: 15,
    color: '#555',
    fontWeight: '600',
  },
})
