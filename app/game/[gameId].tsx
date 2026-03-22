import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useLocalSearchParams, useNavigation } from 'expo-router'
import axios from 'axios'
import { API_URL } from '@/constants/api'

interface LineupPlayer {
  order: number
  position: string
  name: string
  avg: string
}

interface GameLineup {
  isConfirmed: boolean
  awayTeam: { name: string; startingPitcher: string | null; lineup: LineupPlayer[] }
  homeTeam: { name: string; startingPitcher: string | null; lineup: LineupPlayer[] }
}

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

function LineupColumn({
  teamName,
  startingPitcher,
  lineup,
}: {
  teamName: string
  startingPitcher: string | null
  lineup: LineupPlayer[]
}) {
  const logoUrl = TEAM_LOGOS[teamName]
  return (
    <View style={styles.column}>
      <View style={styles.teamHeader}>
        {logoUrl && <Image source={{ uri: logoUrl }} style={styles.teamLogo} resizeMode="contain" />}
        <Text style={styles.teamName}>{teamName}</Text>
      </View>

      {/* 선발투수 */}
      <View style={styles.pitcherRow}>
        <Text style={styles.pitcherLabel}>선발</Text>
        <Text style={styles.pitcherName}>{startingPitcher ?? '-'}</Text>
      </View>

      {/* 타자 라인업 */}
      {lineup.map((player) => (
        <View key={player.order} style={styles.playerRow}>
          <Text style={styles.order}>{player.order}</Text>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.position}>{player.position}</Text>
          </View>
          <Text style={styles.avg}>{player.avg}</Text>
        </View>
      ))}
    </View>
  )
}

export default function GameLineupScreen() {
  const { gameId, srId, seasonId, awayTeam, homeTeam, myTeam } = useLocalSearchParams<{
    gameId: string
    srId: string
    seasonId: string
    awayTeam: string
    homeTeam: string
    myTeam?: string
  }>()
  const navigation = useNavigation()
  const [lineup, setLineup] = useState<GameLineup | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    navigation.setOptions({ title: `${awayTeam} vs ${homeTeam}` })
    axios
      .get<GameLineup>(`${API_URL}/api/games/${gameId}/lineup`, {
        params: { srId, seasonId },
      })
      .then((res) => setLineup(res.data))
      .catch(() => setError('라인업을 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [gameId])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#888" />
      </View>
    )
  }

  if (error || !lineup) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? '데이터가 없습니다.'}</Text>
      </View>
    )
  }

  const showAway = !myTeam || lineup.awayTeam.name === myTeam
  const showHome = !myTeam || lineup.homeTeam.name === myTeam

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {!lineup.isConfirmed && (
        <View style={styles.noticeBanner}>
          <Text style={styles.noticeText}>라인업 발표 전 · 최근 라인업 기준입니다</Text>
        </View>
      )}
      <View style={styles.lineupContainer}>
        {showAway && <LineupColumn teamName={lineup.awayTeam.name} startingPitcher={lineup.awayTeam.startingPitcher} lineup={lineup.awayTeam.lineup} />}
        {showAway && showHome && <View style={styles.divider} />}
        {showHome && <LineupColumn teamName={lineup.homeTeam.name} startingPitcher={lineup.homeTeam.startingPitcher} lineup={lineup.homeTeam.lineup} />}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBanner: {
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    alignItems: 'center',
  },
  noticeText: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '600',
  },
  lineupContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  column: {
    flex: 1,
  },
  divider: {
    width: 1,
    backgroundColor: '#eee',
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
  },
  teamLogo: {
    width: 28,
    height: 28,
  },
  teamName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111',
  },
  pitcherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f8f8f8',
    gap: 8,
  },
  pitcherLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    backgroundColor: '#E85454',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pitcherName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  order: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#888',
    width: 18,
  },
  playerInfo: {
    flex: 1,
    marginLeft: 8,
  },
  playerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
  position: {
    fontSize: 11,
    color: '#888',
    marginTop: 1,
  },
  avg: {
    fontSize: 12,
    color: '#888',
  },
  errorText: {
    fontSize: 14,
    color: '#888',
  },
})
