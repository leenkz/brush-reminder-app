// One card on screen: a label, a tappable time and an on/off switch.
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { formatTime } from './time';

export default function ReminderCard({ label, reminder, onPressTime, onToggle }) {
  const { hour, minute, enabled } = reminder;

  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.label}>{label}</Text>
        <Pressable
          onPress={onPressTime}
          accessibilityRole="button"
          accessibilityLabel={`Change ${label} time`}
        >
          <Text style={[styles.time, !enabled && styles.off]}>
            {formatTime(hour, minute)}
          </Text>
        </Pressable>
        <Text style={styles.hint}>Tap the time to change it</Text>
      </View>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        accessibilityLabel={`${label} reminder`}
        trackColor={{ false: '#cbd5e1', true: '#5eead4' }}
        thumbColor={enabled ? '#0f766e' : '#f8fafc'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  label: { fontSize: 16, fontWeight: '600', color: '#334155' },
  time: { fontSize: 36, fontWeight: '700', color: '#0f172a', marginVertical: 4 },
  off: { color: '#94a3b8' },
  hint: { fontSize: 12, color: '#64748b' },
});
