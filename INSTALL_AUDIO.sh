#!/bin/bash

echo "📦 Installing audio recording and playback library..."

# Install the package
npm install react-native-audio-recorder-player

echo "✅ Package installed!"

# For iOS, install pods
if [ -d "ios" ]; then
  echo "📱 Installing iOS dependencies..."
  cd ios
  pod install
  cd ..
  echo "✅ iOS pods installed!"
fi

echo ""
echo "🎉 Installation complete!"
echo ""
echo "Next steps:"
echo "1. Rebuild your app:"
echo "   - Android: npm run android"
echo "   - iOS: npm run ios"
echo ""
echo "2. The AudioRecorder and AudioPlayer components are ready to use!"
echo ""
echo "Features:"
echo "✅ Real audio recording"
echo "✅ Real audio playback"
echo "✅ Timer displays during recording"
echo "✅ Progress indicator during playback"
echo "✅ Works on both iOS and Android"
