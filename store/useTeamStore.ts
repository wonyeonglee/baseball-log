import { MMKV } from 'react-native-mmkv'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const storage = new MMKV()

const mmkvStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => storage.set(name, value),
  removeItem: (name: string) => storage.delete(name),
}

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
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
)
