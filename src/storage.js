// Saves the reminder settings on the phone so they survive app restarts.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'brush-reminder/settings';

export const DEFAULT_SETTINGS = {
  morning: { hour: 7, minute: 0, enabled: true },
  evening: { hour: 21, minute: 0, enabled: true },
};

export async function loadSettings() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    // Saved values override the defaults.
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEY, JSON.stringify(settings));
}
