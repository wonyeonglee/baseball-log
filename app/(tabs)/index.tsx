import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import axios from 'axios'
import { useRouter } from 'expo-router'
import { API_URL } from '@/constants/api'

const CDN = 'https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/emblem/regular/fixed'

const TEAM_LOGOS: Record<string, string> = {
  KIA: `${CDN}/emblem_HT.png`,
  삼성: `${CDN}/emblem_SS.png`,
  LG: `${CDN}/emblem_LG.png`,
  두산: `${CDN}/emblem_OB.png`,
  KT: `${CDN}/emblem_KT.png`,
  SSG: `${CDN}/emblem_SK.png`,
  롯데: `${CDN}/emblem_LT.png`,
  한화: `${CDN}/emblem_HH.png`,
  NC: `${CDN}/emblem_NC.png`,
  키움: `${CDN}/emblem_WO.png`,
}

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

const STATUS_LABEL: Record<Game['status'], string> = {
  SCHEDULED: '경기 예정',
  IN_PROGRESS: '경기 중',
  FINISHED: '종료',
  CANCELLED: '취소',
}

const STATUS_COLOR: Record<Game['status'], string> = {
  SCHEDULED: '#888',
  IN_PROGRESS: '#E85454',
  FINISHED: '#444',
  CANCELLED: '#bbb',
}

function TeamDisplay({ name, align, isWinner }: { name: string; align: 'left' | 'right'; isWinner: boolean }) {
  const logoUrl = TEAM_LOGOS[name]
  return (
    <View style={[styles.teamDisplay, align === 'right' && styles.teamDisplayReverse]}>
      {logoUrl && (
        <Image source={{ uri: logoUrl }} style={styles.teamLogo} resizeMode="contain" />
      )}
      <Text style={[styles.teamName, isWinner && styles.winnerText]}>{name}</Text>
    </View>
  )
}

function GameCard({ game }: { game: Game }) {
  const router = useRouter()
  const isFinishedOrLive = game.status === 'FINISHED' || game.status === 'IN_PROGRESS'
  const awayWin = game.status === 'FINISHED' && game.awayScore != null && game.homeScore != null && game.awayScore > game.homeScore
  const homeWin = game.status === 'FINISHED' && game.awayScore != null && game.homeScore != null && game.homeScore > game.awayScore

  const handlePress = () => {
    const seasonId = game.gameId.slice(0, 4)
    router.push({
      pathname: '/game/[gameId]',
      params: { gameId: game.gameId, srId: game.srId, seasonId, awayTeam: game.awayTeam, homeTeam: game.homeTeam },
    })
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={handlePress}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.stadium}>{game.stadium}</Text>
        <Text style={[styles.status, { color: STATUS_COLOR[game.status] }]}>
          {game.status === 'SCHEDULED' ? game.startTime : STATUS_LABEL[game.status]}
        </Text>
      </View>

      <View style={styles.matchup}>
        <TeamDisplay name={game.awayTeam} align="left" isWinner={awayWin} />
        {isFinishedOrLive ? (
          <Text style={styles.score}>
            <Text style={awayWin ? styles.winnerScore : undefined}>{game.awayScore}</Text>
            {' : '}
            <Text style={homeWin ? styles.winnerScore : undefined}>{game.homeScore}</Text>
          </Text>
        ) : (
          <Text style={styles.vs}>VS</Text>
        )}
        <TeamDisplay name={game.homeTeam} align="right" isWinner={homeWin} />
      </View>
    </Pressable>
  )
}

export default function TodayGamesScreen() {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchGames = useCallback(async () => {
    try {
      const res = await axios.get<Game[]>(`${API_URL}/api/games/today`)
      setGames(res.data)
      setError(null)
    } catch {
      setError('경기 정보를 불러오지 못했습니다.')
    }
  }, [])

  useEffect(() => {
    fetchGames().finally(() => setLoading(false))
  }, [fetchGames])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchGames()
    setRefreshing(false)
  }, [fetchGames])

  const today = new Date()
  const dateLabel = `${today.getMonth() + 1}월 ${today.getDate()}일`

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#888" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>오늘의 경기</Text>
        <Text style={styles.date}>{dateLabel}</Text>
      </View>

      {error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={fetchGames}>
            <Text style={styles.retryText}>다시 시도</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={games}
          keyExtractor={(item) => item.id}
          contentContainerStyle={games.length === 0 ? styles.emptyContainer : styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>오늘 예정된 경기가 없습니다</Text>
            </View>
          }
          renderItem={({ item }) => <GameCard game={item} />}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
  },
  date: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stadium: {
    fontSize: 12,
    color: '#888',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
  },
  matchup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamDisplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  teamDisplayReverse: {
    flexDirection: 'row-reverse',
  },
  teamLogo: {
    width: 36,
    height: 36,
  },
  teamName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
  },
  winnerText: {
    color: '#E85454',
  },
  winnerScore: {
    color: '#E85454',
  },
  score: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111',
    minWidth: 80,
    textAlign: 'center',
  },
  vs: {
    fontSize: 14,
    fontWeight: '600',
    color: '#bbb',
    minWidth: 80,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#888',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#111',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
  },
})
