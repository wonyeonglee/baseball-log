import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import axios from 'axios'
import { API_URL } from '@/constants/api'
import { Team, useTeamStore } from '@/store/useTeamStore'
import TeamLogo from '@/components/TeamLogo'

export default function TeamSelectScreen() {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { selectedTeam, setSelectedTeam } = useTeamStore()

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
      <Text style={styles.title}>내 팀 선택</Text>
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
              style={[
                styles.card,
                { backgroundColor: item.color },
                isSelected && styles.cardSelected,
              ]}
              onPress={() => setSelectedTeam(item)}
            >
              {isSelected && <Text style={styles.check}>✓</Text>}
              <TeamLogo
                logoUrl={item.logoUrl}
                shortName={item.shortName}
                color={item.color}
                size={52}
              />
              <View style={styles.cardText}>
                <Text style={styles.teamName}>{item.name}</Text>
                <Text style={styles.city}>{item.city}</Text>
              </View>
            </Pressable>
          )
        }}
      />

      {selectedTeam && (
        <View style={[styles.banner, { backgroundColor: selectedTeam.color }]}>
          <Text style={styles.bannerText}>{selectedTeam.name} 선택됨</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#111',
    marginBottom: 4,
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
  banner: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  bannerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#888',
    fontSize: 15,
  },
})
