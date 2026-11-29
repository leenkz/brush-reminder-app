# Brush Reminder

Daily morning and evening reminders to brush your teeth. Settings stay on the
phone. No account or server. These steps assume an Android phone.

## You need
- Node.js 22.13 or newer on the 22 line, or 24.3 or newer on the 24 line (`node -v`)
- A computer and an Android phone

## 1. Run it for testing (Expo Go)

Unzip, open a terminal in the `brush-reminder` folder, then:

```bash
npm install
npx expo start
```

1. On your phone, install **Expo Go for SDK 58** from https://expo.dev/go
   (the Play Store copy may still be on an older SDK). Remove an older Expo Go
   first if the install is refused.
2. Connect the phone and computer to the same Wi-Fi.
3. In Expo Go, scan the QR code shown in the terminal.
4. Allow notifications, then tap **Send test reminder**.

If the phone cannot connect (common on school or public Wi-Fi), run
`npx expo start --tunnel`.

Edits you save in the code appear on the phone straight away.
The computer must keep running to load the app this way.

## 2. Install it properly (APK)

This gives you a standalone app that does not need Expo Go or your computer.
It is built on Expo's servers, so create a free account at https://expo.dev.

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

- Answer yes to creating the EAS project and generating a new Android keystore.
- Wait for the build (free builds can sit in a queue).
- Open the link or QR code on your phone, download the APK and install it.
  Allow "install unknown apps" if Android asks.

You can share that same link with friends.

## 3. Check it works
- [ ] Test reminder appears after about 5 seconds
- [ ] Set a time 3 minutes ahead, close the app, wait for the notification
- [ ] Restart the phone and check that the next reminder still arrives
- [ ] Switch a reminder off and confirm it stays quiet
- [ ] Turn notifications off in phone settings: the app should show a warning

**Late or missing reminders:** Android may delay them to save battery. In phone
settings, find the app's battery option and choose "Unrestricted" or turn off
optimisation. Also check that Do Not Disturb is off.

## 4. Publish on Google Play

1. In `app.json`, confirm `android.package` (`com.naim.brushreminder`). It
   **cannot be changed** after your first upload.
2. Replace the placeholder icons in `assets/` with your own.
3. Create a Play Console account (one-time $25).
4. Build the store file (an `.aab`):
   `npx eas-cli@latest build -p android --profile production`
5. In Play Console, create the app and fill in the store listing, screenshots,
   content rating, Data safety form and a privacy policy link. This version
   sends no data anywhere; update your answers if you add analytics or accounts.
6. Upload the `.aab` to a **closed testing** release and invite testers.
7. New personal accounts need at least 12 testers opted in for 14 continuous
   days. Then apply for production access and publish after review.

For updates, raise `version` in `app.json`, build again and upload.

## How the code works

| File | Job |
|---|---|
| `App.js` | The screen. Holds settings in state and reacts to taps |
| `src/ReminderCard.js` | One reminder: time and on/off switch |
| `src/notifications.js` | Permission, scheduling and the test reminder |
| `src/storage.js` | Saves and loads settings |
| `src/time.js` | Formats times and works out the next reminder |
| `app.json` | App name, package ID, icons, plugins |
| `eas.json` | Build types: `preview` (APK), `production` (store) |

When you change a time: `App.js` updates the state, which redraws the screen,
saves the settings, cancels the old notifications and schedules new ones. The
phone then delivers them even when the app is closed.

Suggested reading order: `time.js`, `storage.js`, `ReminderCard.js`,
`notifications.js`, `App.js`.
