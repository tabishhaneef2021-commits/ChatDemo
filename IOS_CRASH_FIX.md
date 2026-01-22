# iOS Crash Fix - Microphone Recording

## What I Fixed

### 1. Updated Info.plist
✅ Changed microphone permission description to be more specific:
```xml
<key>NSMicrophoneUsageDescription</key>
<string>This app needs access to your microphone to record audio messages</string>
```

### 2. Added Better Error Handling
✅ Added try-catch blocks around recording start
✅ Added detailed console logging
✅ Added user-friendly error alert on iOS

### 3. Import Fix
✅ Added `Alert` to imports to show error messages

## How to Fix the Crash

### Step 1: Clean and Rebuild iOS
```bash
cd ios
rm -rf build
rm -rf Pods
rm -rf Podfile.lock
pod install
cd ..
npm run ios
```

### Step 2: Check Microphone Permission

After rebuilding, when you tap the microphone button:
1. iOS will show a permission dialog: "DemoApp would like to access the Microphone"
2. **Tap "Allow"**
3. Recording should start

### Step 3: If Permission Dialog Doesn't Appear

The app might have already cached a "denied" permission. Reset it:

1. **On Simulator:**
   - Simulator → Device → Erase All Content and Settings
   - Reinstall the app

2. **On Physical Device:**
   - Settings → Privacy & Security → Microphone
   - Find your app in the list
   - Toggle it ON
   - Or: Settings → General → Reset → Reset Location & Privacy

### Step 4: Check for Console Errors

Run with logs:
```bash
npx react-native log-ios
```

Look for these messages:
```
✅ Starting recorder with path: audio.m4a
✅ Recording started successfully: /path/to/audio.m4a
```

Or error messages:
```
❌ Failed to start recording: [error details]
```

## Common iOS Recording Errors

### Error 1: "Recording failed with status -50"
**Cause:** No microphone permission
**Fix:** Go to Settings → Privacy → Microphone → Enable for app

### Error 2: "Cannot record audio"
**Cause:** Info.plist missing NSMicrophoneUsageDescription
**Fix:** Already fixed! Rebuild the app.

### Error 3: App crashes immediately
**Cause:** Trying to access microphone without permission description
**Fix:** Already fixed in Info.plist. Just rebuild.

### Error 4: "Audio format not supported"
**Cause:** iOS encoding settings issue
**Fix:** Already using correct format (m4a with mpeg4)

## Test Recording on iOS

After rebuilding:

1. **Tap microphone** → Should see permission dialog
2. **Allow permission** → Recording should start
3. **Watch timer** → Should count 0:00 → 0:01 → 0:02
4. **Tap send** → Audio message created
5. **Tap play** → Audio should play back

## Verify Permission Is Set

Check if the permission is in your Info.plist:
```bash
cat ios/DemoApp/Info.plist | grep -A 1 "NSMicrophoneUsageDescription"
```

Should output:
```xml
<key>NSMicrophoneUsageDescription</key>
<string>This app needs access to your microphone to record audio messages</string>
```

## Debug with Xcode

For more detailed crash info:

1. Open `ios/DemoApp.xcworkspace` in Xcode
2. Run the app from Xcode (Cmd+R)
3. Tap microphone button
4. If it crashes, Xcode will show the exact crash location
5. Check the console for error messages

## What Should Happen Now

After rebuilding:
- ✅ No crash when tapping microphone
- ✅ Permission dialog appears
- ✅ Recording starts after allowing
- ✅ Timer counts smoothly
- ✅ Audio saves and plays back

## If Still Crashing

1. **Check Xcode console** for exact error
2. **Verify pod install succeeded** - no errors during `pod install`
3. **Clean build folder** in Xcode: Product → Clean Build Folder (Cmd+Shift+K)
4. **Try on physical device** instead of simulator
5. **Share crash log** from Xcode console

## Quick Rebuild Command

```bash
cd ios && rm -rf build && pod install && cd .. && npm run ios
```

This will:
1. Remove old build files
2. Reinstall pods
3. Rebuild and run the app

The crash should be fixed after this rebuild! 🎉
