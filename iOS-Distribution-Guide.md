# 📱 iOS Distribution Guide for Meaty App

## 🎯 Overview
This guide shows you how to create and distribute iOS builds that can be installed directly on iPhones without the App Store, similar to how you share APK files for Android.

## 📋 Prerequisites
1. **EAS CLI installed**: `npm install -g eas-cli` ✅ (Already installed)
2. **Expo account**: Sign up at expo.dev ✅ (Already logged in)
3. **Apple Developer Account** (Required for iOS builds - $99/year)

## ⚠️ Important Note
Unlike Android APKs, iOS builds require:
- **Apple Developer Account** ($99/year)
- **Code signing certificates**
- **Provisioning profiles**

This is due to Apple's security requirements - all iOS apps must be signed with valid certificates.

## 🔧 Setup Steps

### 1. Get Apple Developer Account
- Go to https://developer.apple.com/
- Sign up for Apple Developer Program ($99/year)
- Wait for approval (usually 24-48 hours)

### 2. Configure EAS with Apple Account
```bash
eas credentials
```
Select iOS → Build Credentials → Log in with Apple Account

## 🏗️ Building for iOS Distribution

### Option 1: Internal Distribution (Recommended)
This creates a link that can be shared and installed directly on iPhones:

```bash
# Build for internal distribution
eas build --platform ios --profile preview
```

### Option 2: Both Platforms
Build both Android and iOS simultaneously:

```bash
eas build --platform all --profile preview
```

## 📤 How iOS Distribution Works

### After Build Completion:
1. **Build completes** → You'll get a **download link**
2. **Share the link** with iPhone users
3. **Users visit link** on their iPhone Safari browser
4. **Tap "Install"** → App installs directly to device

### Example Installation Process:
1. Send link via WhatsApp/Email/SMS
2. User opens link on iPhone
3. User taps "Install App"
4. App appears on home screen

## 🛡️ Important Notes

### For Device Installation:
- Users need to **trust the developer certificate**
- Go to: Settings → General → VPN & Device Management
- Trust your developer profile

### Distribution Limits:
- **Internal Distribution**: Up to 100 devices
- **TestFlight**: Up to 10,000 users (requires App Store Connect)
- **Enterprise**: Unlimited (requires Enterprise account - $299/year)

## 📱 Build Commands Summary

| Purpose | Command | Requirements |
|---------|---------|-------------|
| **Internal iOS** | `eas build --platform ios --profile preview` | Apple Developer Account |
| **Development iOS** | `eas build --platform ios --profile development` | Apple Developer Account |
| **Both Platforms** | `eas build --platform all --profile preview` | Apple Developer Account |
| **Android Only** | `eas build --platform android --profile preview` | None (Free) |

## 🆓 Free Alternative: Expo Go

For testing without Apple Developer Account:

```bash
# Start development server
npx expo start

# Users can scan QR code with Expo Go app
# Available on App Store for free
```

**Limitations**: Requires Expo Go app, some features may not work

## 💰 Cost Comparison

| Method | Cost | Distribution |
|--------|------|-------------|
| **Android APK** | Free | Direct sharing |
| **iOS Internal** | $99/year (Apple) | Direct sharing (100 devices) |
| **TestFlight** | $99/year (Apple) | App Store Connect (10k users) |
| **Expo Go** | Free | QR Code (testing only) |

## 🚀 Next Steps

### If you have Apple Developer Account:
```bash
# 1. Configure credentials
eas credentials

# 2. Build for iOS
eas build --platform ios --profile preview

# 3. Share the generated link!
```

### If you don't have Apple Developer Account:
1. **For testing**: Use Expo Go (free)
2. **For distribution**: Get Apple Developer Account ($99/year)
3. **Alternative**: Focus on Android distribution (free)

## ⚡ Android Build (Working Now)

Your Android builds are already working:

```bash
# Build Android APK for sharing
eas build --platform android --profile preview
```

## 🆘 Troubleshooting

### Common Issues:
1. **"No Apple Developer Account"** → Sign up at developer.apple.com
2. **"App can't be installed"** → User needs to trust developer certificate
3. **"Build failed"** → Check Apple Developer account settings
4. **"Profile not found"** → Run `eas build:configure` first

### Getting Help:
- EAS Documentation: https://docs.expo.dev/build/introduction/
- Expo Forums: https://forums.expo.dev/

---

**💡 Summary**: iOS distribution requires Apple Developer Account ($99/year), but then works exactly like Android APK sharing - build once, share link, install directly!**