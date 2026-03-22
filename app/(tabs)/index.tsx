import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import axios from 'axios'
import { API_URL } from '@/constants/api'

interface Game {
  id: string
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

function GameCard({ game }: { game: Game }) {
  const isFinishedOrLive = game.status === 'FINISHED' || game.status === 'IN_PROGRESS'

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.stadium}>{game.stadium}</Text>
        <Text style={[styles.status, { color: STATUS_COLOR[game.status] }]}>
          {game.status === 'SCHEDULED' ? game.startTime : STATUS_LABEL[game.status]}
        </Text>
      </View>

      <View style={styles.matchup}>
        <Text style={styles.teamName}>{game.awayTeam}</Text>
        {isFinishedOrLive ? (
          <Text style={styles.score}>
            {game.awayScore} : {game.homeScore}
          </Text>
        ) : (
          <Text style={styles.vs}>VS</Text>
        )}
        <Text style={styles.teamName}>{game.homeTeam}</Text>
      </View>
    </View>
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
  teamName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    flex: 1,
    textAlign: 'center',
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
