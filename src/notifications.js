// Everything that talks to the phone's notification system.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'brushing';

const MESSAGES = {
  morning: { title: 'Good morning 🪥', body: 'Time to brush your teeth.' },
  evening: { title: 'Before bed 🌙', body: 'Brush your teeth before you sleep.' },
};

// Show the notification even when the app is open on screen.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Android groups notifications into "channels". This returns our channel's ID,
// or undefined if there is no channel to use.
async function setUpChannel() {
  if (Platform.OS !== 'android') return undefined;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Brushing reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
    return CHANNEL_ID;
  } catch (error) {
    // Some Expo Go versions crash here. Carry on with Android's default channel.
    console.log('Channel setup failed:', error.message);
    return undefined;
  }
}

// ask = true may show the permission pop-up; ask = false only checks.
export async function hasPermission({ ask }) {
  await setUpChannel();
  let status = await Notifications.getPermissionsAsync();
  if (!status.granted && ask) {
    status = await Notifications.requestPermissionsAsync();
  }
  return status.granted;
}

// Android may delay reminders unless "Alarms & reminders" is allowed.
export async function canBeOnTime() {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch {
    return true; // Cannot check here, so don't show a warning.
  }
}

// Opens the phone setting where the user can allow it.
export async function askToBeOnTime() {
  await Notifications.requestExactAlarmPermissionsAsync();
}

// Clear the old schedule, then add one daily notification per enabled reminder.
export async function scheduleReminders(settings) {
  const channelId = await setUpChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const [name, { hour, minute, enabled }] of Object.entries(settings)) {
    if (!enabled) continue;
    await Notifications.scheduleNotificationAsync({
      content: MESSAGES[name],
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId,
      },
    });
  }
}

export async function sendTestReminder() {
  const channelId = await setUpChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Test reminder 🪥', body: 'Notifications are working.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId,
    },
  });
}
