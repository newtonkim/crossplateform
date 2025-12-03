# VectorBrigdge (vectorbrigdge)

VectorBrigdge cross-platform demo

## Install the dependencies
```bash
yarn
# or
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)
```bash
quasar dev
```

### Electron dev run
```bash
quasar dev -m electron
```

### Cordova Android dev run (emulator/device)
```bash
quasar dev -m cordova -T android
```

Ensure `JAVA_HOME`, `ANDROID_HOME`, and `GRADLE_HOME` are set. Install Android SDK platform 35 and build-tools 35.0.0.

### Lint the files
```bash
yarn lint
# or
npm run lint
```


### Format the files
```bash
yarn format
# or
npm run format
```


### Build the app for production
```bash
quasar build
```

### Build targets
- Electron (packaged app): `quasar build -m electron`
- Cordova Android APK: `quasar build -m cordova -T android`

### Packaging notes
- Windows executable: run `quasar build -m electron` on Windows (or cross-compile with proper tooling) to generate the .exe; configure signing in `electron` packager/builder options if available.
- Android APK: `quasar build -m cordova -T android`; ensure `JAVA_HOME`, `ANDROID_HOME`, and a release keystore are configured for signed builds.
- Smoke-run artifacts after build to verify launch. Document any platform-specific limitations in release notes/README.

### Feature validation checklist
- Electron dev run works; Cordova dev run works on emulator/device.
- Printing: printers list populates; sample print succeeds or shows a handled error if no driver/device.
- Remote API: “Fetch sample data” succeeds; errors surface with message; log shows status.
- Local DB: add/delete notes works; transaction demo adds two rows then rolls back with a log entry; list refreshes via Reload.
- Hot-update: “Check updates” shows progress and available/current versions; “Download” simulates progress; Cordova hot-update simulation logs each step.
- Builds: `.exe` via Electron packager and `.apk` via Cordova build can be generated; document signing keys and platform prerequisites if distributing.

### Notes
- Electron IPC is whitelisted via the preload bridge (`printer:*`, `remote:fetch`, `db:txn`, `update:*`).
- Printing uses the `printer` module when available, otherwise falls back to a simulated printer.
- Remote API defaults to `https://jsonplaceholder.typicode.com/todos/1` with retry/backoff.
- Local DB uses IndexedDB in the renderer for Android compatibility.

### Customize the configuration
See [Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).
