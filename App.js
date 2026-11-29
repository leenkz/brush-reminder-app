import DateTimePicker from '@react-native-community/datetimepicker';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  askToBeOnTime,
  canBeOnTime,
  hasPermission,
  scheduleReminders,
  sendTestReminder,
} from './src/notifications';
import ReminderCard from './src/ReminderCard';
import { loadSettings, saveSettings } from './src/storage';
import { describeNext, toDate } from './src/time';

const LABELS = { morning: 'Morning', evening: 'Evening' };

export default function App() {
  const [settings, setSettings] = useState(null); // null while loading
  const [allowed, setAllowed] = useState(true);
  const [onTime, setOnTime] = useState(true);
  const [editing, setEditing] = useState(null); // 'morning', 'evening' or null
  const [, setTick] = useState(0); // changing this redraws the screen
  const latest = useRef(null); // newest settings, readable from any callback
  const queue = useRef(Promise.resolve()); // runs scheduling jobs one at a time

  // Check permission, then make the phone's schedule match the settings.
  function sync(next, ask) {
    queue.current = queue.current
      .then(async () => {
        const granted = await hasPermission({ ask });
        setAllowed(granted);
        setOnTime(await canBeOnTime());
        if (granted) await scheduleReminders(next);
      })
      .catch((error) => Alert.alert('Could not set reminders', String(error.message ?? error)));
    return queue.current;
  }

  // Called whenever the user changes a time or a switch.
  function update(name, changes) {
    const next = { ...latest.current, [name]: { ...latest.current[name], ...changes } };
    latest.current = next;
    setSettings(next);
    saveSettings(next).catch(() => Alert.alert('Could not save your settings'));
    sync(next, true);
  }

  // Runs once when the app opens.
  useEffect(() => {
    loadSettings().then((saved) => {
      latest.current = saved;
      setSettings(saved);
      sync(saved, true);
    });

    // When you come back to the app (e.g. from phone settings), check again.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && latest.current) sync(latest.current, false);
    });
    // Keep the "next reminder" text current.
    const timer = setInterval(() => setTick((t) => t + 1), 30000);

    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, []);

  function onTimePicked(_event, date) {
    const name = editing;
    // Android's picker is a pop-up that closes after OK. iOS stays until "Done".
    if (Platform.OS === 'android') setEditing(null);
    update(name, { hour: date.getHours(), minute: date.getMinutes(), enabled: true });
  }

  async function onAllowOnTime() {
    try {
      await askToBeOnTime();
      sync(latest.current, false); // reschedule using the new permission
    } catch (error) {
      Alert.alert('Could not open the setting', String(error.message ?? error));
    }
  }

  async function onTest() {
    await queue.current;
    if (!(await hasPermission({ ask: true }))) {
      setAllowed(false);
      return;
    }
    try {
      await sendTestReminder();
      Alert.alert('Test scheduled', 'It should appear in about 5 seconds.');
    } catch (error) {
      Alert.alert('Could not send test', String(error.message ?? error));
    }
  }

  const next = settings && describeNext(settings);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        {!settings ? (
          <ActivityIndicator style={styles.loading} size="large" color="#0f766e" />
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.title}>Brush Reminder 🪥</Text>
            <Text style={styles.subtitle}>
              {!allowed
                ? 'Reminders are blocked'
                : next
                  ? `Next reminder: ${next}`
                  : 'All reminders are off'}
            </Text>

            {!allowed && (
              <Pressable style={styles.warning} onPress={() => Linking.openSettings()}>
                <Text style={styles.warningText}>
                  Notifications are turned off. Tap here to open settings and allow them.
                </Text>
              </Pressable>
            )}

            {allowed && !onTime && (
              <Pressable style={styles.warning} onPress={onAllowOnTime}>
                <Text style={styles.warningText}>
                  Reminders may be late. Tap here and allow "Alarms &amp; reminders".
                </Text>
              </Pressable>
            )}

            {Object.keys(LABELS).map((name) => (
              <ReminderCard
                key={name}
                label={LABELS[name]}
                reminder={settings[name]}
                onPressTime={() => setEditing(name)}
                onToggle={(enabled) => update(name, { enabled })}
              />
            ))}

            {editing && (
              <View>
                <DateTimePicker
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  value={toDate(settings[editing])}
                  onValueChange={onTimePicked}
                  onDismiss={() => setEditing(null)}
                />
                {Platform.OS === 'ios' && (
                  <Pressable style={styles.button} onPress={() => setEditing(null)}>
                    <Text style={styles.buttonText}>Done</Text>
                  </Pressable>
                )}
              </View>
            )}

            <Pressable style={styles.button} onPress={onTest} accessibilityRole="button">
              <Text style={styles.buttonText}>Send test reminder</Text>
            </Pressable>
          </ScrollView>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f0fdfa' },
  loading: { flex: 1 },
  content: { padding: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#134e4a' },
  subtitle: { fontSize: 16, color: '#475569', marginTop: 8, marginBottom: 24 },
  warning: { backgroundColor: '#fef3c7', borderRadius: 12, padding: 16, marginBottom: 16 },
  warningText: { color: '#78350f', fontSize: 14 },
  button: {
    backgroundColor: '#0f766e',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
