# Frigo SOS

A React application built with TypeScript and Vite, with mobile support powered by Capacitor.

Frigo SOS can run as a web application or be packaged as a native Android/iOS application without rewriting the frontend in React Native.

## Tech Stack

- React
- TypeScript
- Vite
- Capacitor

## Getting Started

### Prerequisites

Before getting started, make sure you have:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone <repository-url>
cd frigo-sos/frontend
```

Replace `<repository-url>` with the actual repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Vite will display a local URL, usually:

```text
http://localhost:5173
```

Open it in your browser.

### 4. Build for production

```bash
npm run build
```

The production build will be generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Mobile Application

Frigo SOS uses [Capacitor](https://capacitorjs.com/) to package the existing React application into Android and iOS applications.

Capacitor runs the web application inside a native WebView and provides access to native device features through plugins.

### Prerequisites

**Android**

- Android Studio
- Android SDK
- Android SDK Platform-Tools
- An Android emulator or physical device

**iOS**

- macOS
- Xcode
- iOS Simulator or a physical iOS device

> iOS applications must be built using macOS and Xcode. Linux and Windows users can still develop the web and Android versions.

### Android Setup

If the Android platform has not yet been added to the project:

```bash
npm install @capacitor/android
npx cap add android
```

Build the frontend and synchronize the Android project:

```bash
npm run build
npx cap sync android
```

#### Option A: Android Studio

Open the native project:

```bash
npx cap open android
```

Then:

1. Wait for Gradle synchronization.
2. Start an emulator or connect an Android phone.
3. Select your device.
4. Click **Run**.

#### Option B: Physical Android Device

1. Enable Developer Options on your phone.
2. Enable USB Debugging.
3. Connect your phone using USB.
4. Accept the debugging authorization prompt.

Install ADB if necessary.

**Linux (Debian/Ubuntu/Pop!_OS):**

```bash
sudo apt install adb
```

**Windows:**

Download [Android SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) and add the extracted directory to your PATH.

Check whether your phone is detected:

```bash
adb devices
```

If your device appears with the status `device`, install the application.

**Linux / macOS:**

```bash
cd android
./gradlew installDebug
```

**Windows (PowerShell):**

```powershell
cd android
.\gradlew.bat installDebug
```

If you only want to generate an APK without installing it:

```bash
cd android
./gradlew assembleDebug
```

The APK will be available at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### iOS Setup (macOS only)

Add the iOS platform if it has not already been added:

```bash
npm install @capacitor/ios
npx cap add ios
```

Build and synchronize:

```bash
npm run build
npx cap sync ios
```

Open the project in Xcode:

```bash
npx cap open ios
```

Select a simulator or connected device and click **Run**.

## Development Workflow

When modifying the React frontend, rebuild and synchronize Capacitor before testing the changes in the native application:

```bash
npm run build
npx cap sync
```

Then reinstall or rerun the application.

You do not need to rebuild the native application for every frontend change when testing in the browser:

```bash
npm run dev
```

## Useful Commands

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build the frontend |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npx cap sync` | Synchronize native platforms |
| `npx cap sync android` | Synchronize Android |
| `npx cap sync ios` | Synchronize iOS |
| `npx cap open android` | Open Android Studio |
| `npx cap open ios` | Open Xcode |
| `npx cap run android` | Build and run on Android |
| `npx cap run ios` | Build and run on iOS |

## Important Notes

- Capacitor bundles the production frontend into the native application.
- A remote frontend server is not required to run the packaged application.
- Backend APIs must still be reachable from the device.
- If your backend runs on your computer, remember that `localhost` on a phone refers to the phone itself, not your computer.
- Changes to frontend source files require rebuilding and synchronizing the native project.
- Keep `android/local.properties` out of Git because it contains machine-specific SDK paths.
- Do not commit build outputs or generated dependencies such as `node_modules/` and `dist/`.

## Documentation

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Vite](https://vite.dev/guide/)
- [Capacitor](https://capacitorjs.com/docs)
- [Android Setup](https://capacitorjs.com/docs/android)
- [iOS Setup](https://capacitorjs.com/docs/ios)
- [Capacitor Plugins](https://capacitorjs.com/docs/plugins)

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a branch for your changes.
3. Make your changes and test them locally.
4. Commit your changes.
5. Open a Pull Request describing what you changed.

Please keep changes focused and make sure the project builds successfully before submitting a Pull Request.
