# Notifications — AlgoTrainer

Local daily reminder notifications powered by `expo-notifications`. No push
server, no device tokens, works fully offline — the OS fires the notification
on schedule even if the app is killed.

## Files

| File | Role |
|------|------|
| `lib/notifications.ts` | All notification logic (permissions, channel, schedule, cancel) |
| `app/(tabs)/settings.tsx` | "Daily Reminder" toggle in Settings → Preferences |
| `app.config.ts` | `"expo-notifications"` plugin (injects `POST_NOTIFICATIONS` + icon metadata) |
| `package.json` | `expo-notifications ~0.32.17` |

## How it works

### 1. Notification handler (foreground display)

Registered once at module load so reminders show as a banner + sound even
when the app is open:

```ts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```

### 2. Android channel

Android 8+ requires a channel before posting notifications.
`ensureAndroidChannel()` creates `daily-reminder` with
`AndroidImportance.DEFAULT`, a vibration pattern, and the brand color `#0b63c9`.
It runs inside both the permission request and the scheduling call.

### 3. Enable flow — `enableNotifications()`

```
request permission → ensure channel → cancel old reminder → schedule → persist
```

The core call uses a `DAILY` trigger at 9:00 AM local time:

```ts
const id = await Notifications.scheduleNotificationAsync({
  content: {
    title: 'Time to learn!',
    body: "Don't break your streak — complete your daily DSA practice.",
    sound: true,
  },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: 9,
    minute: 0,
    channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
  },
});
```

The returned ID is stored in AsyncStorage (`daily_reminder_notification_id`)
alongside the enabled flag (`notifications_enabled = 'true'`).

### 4. Disable flow — `disableNotifications()`

Reads the stored notification ID and calls
`cancelScheduledNotificationAsync(id)` — targeted cancellation, so nothing
else scheduled by the app is affected. Then sets the flag to `'false'`.

### 5. Status check — `areNotificationsEnabled()`

Reads the AsyncStorage flag **and** re-verifies
`Notifications.getPermissionsAsync()`. This catches the case where the user
revoked permission in system settings while our stored flag still says
"enabled" — the toggle will correctly show OFF.

## Settings UI wiring

`app/(tabs)/settings.tsx` calls `enableNotifications` /
`disableNotifications` directly on toggle (the function handles the
permission prompt internally). If permission is denied, the toggle reverts
and a `settings.notificationsDenied` toast is shown.

## Storage keys

| Key | Value |
|-----|-------|
| `notifications_enabled` | `'true'` / `'false'` |
| `daily_reminder_notification_id` | Expo notification ID string |

Both stored via `@react-native-async-storage/async-storage`.

## Design decisions

- **Local, not push** — a daily reminder doesn't need a server. No Expo Push
  tokens, no backend endpoint, works offline.
- **OS-scheduled** — the `DAILY` trigger is handled by the OS alarm system;
  no background fetch or foreground service required.
- **Idempotent enable** — enabling cancels any previously scheduled reminder
  first, so toggling on/off/on never stacks duplicates.
- **Channel importance `DEFAULT`** — sound + vibration but no heads-up
  interruption; appropriate for a learning reminder.

## Testing

Notifications cannot be fully verified in Expo Go — use a development build:

```bash
npx expo run:android          # local dev build
# or
npx eas-cli build --platform android --profile development
```

### Quick test (don't wait until 9 AM)

Temporarily change the trigger in `lib/notifications.ts` to a one-shot
10-second timer:

```ts
trigger: {
  type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
  seconds: 10,
  repeats: false,
  channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
},
```

Enable the toggle, background the app, and the notification should fire
within ~10 seconds. **Revert to `DAILY` before committing.**

### Manual checklist

- [ ] Toggle ON → system permission prompt appears → grant → toggle stays ON
- [ ] Toggle OFF → scheduled notification cancelled
- [ ] Kill app → notification still fires at scheduled time
- [ ] Revoke permission in system settings → toggle shows OFF on next open
- [ ] Toggle ON twice → only one notification scheduled (no duplicates)

## Known limitations / future work

- Fixed 9:00 AM reminder — no user-configurable time yet (the
  `scheduleDailyReminder(hour)` stub accepts an hour but always calls
  `enableNotifications()` with the default).
- English-only notification content — strings are hardcoded in
  `lib/notifications.ts`, not routed through i18n.
- Local notifications only — marketing/broadcast pushes would need Expo
  Push API + device tokens (separate system).
- `checkAndShowReminder()` is currently a no-op kept for API compatibility;
  scheduling is entirely OS-driven.
