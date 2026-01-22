# Android Timer Debugging Guide

## Current Implementation
The timer in `AudioRecorder.tsx` uses:
- `setInterval` with 250ms checks
- Time-based calculation from `Date.now()`
- Conditional updates (only when second changes)
- Ref-based duration tracking

## If Timer Still Doesn't Work on Android

### 1. Check Android Developer Options
On your Android device:
1. Go to **Settings → Developer Options**
2. Look for these settings and **DISABLE** them:
   - "Don't keep activities"
   - "Limit background processes"
3. Look for **"Animation scale"** settings:
   - Window animation scale: 1x
   - Transition animation scale: 1x
   - Animator duration scale: 1x (NOT 0x or off)

### 2. Battery Optimization
1. Go to **Settings → Apps → DemoApp**
2. Battery → **Unrestricted**
3. Or Settings → Battery → Battery Optimization → Find DemoApp → **Don't optimize**

### 3. Test with Console Logs
Add these logs to `AudioRecorder.tsx` inside the setInterval:
```typescript
intervalRef.current = setInterval(() => {
  const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
  console.log(`[TIMER] Elapsed: ${elapsed}, Ref: ${durationRef.current}`);

  if (elapsed !== durationRef.current) {
    console.log(`[TIMER] Updating to ${elapsed}`);
    durationRef.current = elapsed;
    setDuration(elapsed);
  }
}, 250);
```

Run with `npx react-native log-android` and check if:
- Logs appear every 250ms
- The elapsed value increases correctly
- State updates are being called

### 4. Possible Root Causes

**If logs show correct timing but UI doesn't update:**
- React Native bridge is batching updates
- Solution: Try `setDuration(prev => elapsed)` instead of `setDuration(elapsed)`

**If logs don't appear at 250ms intervals:**
- Android is throttling setInterval
- Solution: Use React Native Reanimated (see below)

**If logs stop after a few seconds:**
- Component is unmounting or re-rendering
- Check the component tree and parent re-renders

### 5. Alternative: Use React Native Reanimated

If nothing else works, we can use Reanimated's worklet-based timer that runs on the UI thread (bypasses JS bridge entirely). This is the most reliable solution for Android but requires some refactoring.

Would you like me to implement the Reanimated solution?
