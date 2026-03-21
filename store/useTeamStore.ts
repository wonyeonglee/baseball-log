import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface Team {
  id: string
  name: string
  shortName: string
  color: string
  city: string
  logoUrl: string | null
}

interface TeamStore {
  selectedTeam: Team | null
  setSelectedTeam: (team: Team) => void
}

export const useTeamStore = create<TeamStore>()(
  persist(
    (set) => ({
      selectedTeam: null,
      setSelectedTeam: (team) => set({ selectedTeam: team }),
    }),
    {
      name: 'team-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
)
