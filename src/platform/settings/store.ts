import { create } from 'zustand'

import type { ERPSettingValue } from './types'

interface SettingsState {
  settings: ERPSettingValue[]
  setSetting: (setting: ERPSettingValue) => void
  getSetting: (key: string) => unknown
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: [],

  setSetting: (setting) => {
    set((state) => ({
      settings: [
        ...state.settings.filter((item) => item.key !== setting.key),
        setting,
      ],
    }))
  },

  getSetting: (key) => {
    return get().settings.find((item) => item.key === key)?.value
  },
}))

