// lib/notifications.ts - Local daily reminder notifications via expo-notifications
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const NOTIFICATIONS_KEY = 'notifications_enabled';
const REMINDER_ID_KEY = 'daily_reminder_notification_id';
const CHANNEL_ID = 'daily-reminder';
const REMINDER_HOUR = 9;
const REMINDER_MINUTE = 0;

// Show notifications as a banner/sound even when the app is in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily learning reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0b63c9',
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    await ensureAndroidChannel();
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

export async function enableNotifications(): Promise<boolean> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return false;

    await ensureAndroidChannel();

    // Replace any previously scheduled reminder so re-enabling doesn't stack duplicates.
    await cancelScheduledReminder();

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to learn!',
        body: "Don't break your streak — complete your daily DSA practice.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: REMINDER_HOUR,
        minute: REMINDER_MINUTE,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });

    await AsyncStorage.setItem(REMINDER_ID_KEY, id);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, 'true');
    return true;
  } catch (error) {
    console.error('Failed to enable notifications:', error);
    return false;
  }
}

async function cancelScheduledReminder(): Promise<void> {
  try {
    const id = await AsyncStorage.getItem(REMINDER_ID_KEY);
    if (id) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
  } catch {
    // ignore — fall through to clearing state
  }
  try {
    await AsyncStorage.removeItem(REMINDER_ID_KEY);
  } catch {
    // ignore
  }
}

export async function disableNotifications(): Promise<boolean> {
  try {
    await cancelScheduledReminder();
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, 'false');
    return true;
  } catch (error) {
    console.error('Failed to disable notifications:', error);
    return false;
  }
}

export async function areNotificationsEnabled(): Promise<boolean> {
  try {
    const enabled = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    if (enabled !== 'true') return false;

    // Verify permission is still granted (user may have revoked it in system settings).
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Failed to check notification status:', error);
    return false;
  }
}

export async function checkAndShowReminder() {
  const enabled = await areNotificationsEnabled();
  if (!enabled) return;
  // Scheduling is handled by the OS via the daily trigger set in enableNotifications().
}

export async function scheduleDailyReminder(hour: number = REMINDER_HOUR) {
  void hour;
  await enableNotifications();
}

export async function cancelAllNotifications() {
  await disableNotifications();
}
