// Build-time settings that depend on files and keys you add (see README):
//  - google-services.json / GoogleService-Info.plist (TripArro's Firebase project) → push alerts;
//  - GOOGLE_MAPS_ANDROID_KEY / GOOGLE_MAPS_IOS_KEY → Google Maps (iPhone uses Apple Maps without an iOS key);
//  - API_URL → another Smart Service address; ANDROID_VERSION_CODE → the Play build number.
const fs = require('fs');
module.exports = ({ config }) => {
  const plugins = [...config.plugins];
  const firebase = { android: fs.existsSync('./google-services.json'), ios: fs.existsSync('./GoogleService-Info.plist') };
  if (firebase.android) config.android.googleServicesFile = './google-services.json';
  if (firebase.ios) config.ios.googleServicesFile = './GoogleService-Info.plist';
  if (firebase.android || firebase.ios) plugins.push('@react-native-firebase/app', '@react-native-firebase/messaging');
  // Android release: the code shrinker (R8) removed the background-task database classes, so the app closed on start.
  const keepRules = [
    '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
    '-keep class androidx.work.impl.WorkDatabase_Impl { *; }',
    '-keep class androidx.work.** { *; }',
    '-keep class androidx.room.** { *; }',
    '-keep class com.razorpay.** { *; }',
    '-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod',
    '-dontwarn com.razorpay.**',
    '-keep class com.reactnativegooglesignin.** { *; }',
    '-optimizations !method/inlining/*',
  ].join('\n');
  plugins.push(['expo-build-properties', { ios: { useFrameworks: 'static', forceStaticLinking: ['RNFBApp', 'RNFBMessaging'] }, android: { extraProguardRules: keepRules } }]);
  // Google sign-in: Android needs nothing here (an Android OAuth client in Google Cloud). iPhone needs the iOS client ID.
  const googleIos = process.env.GOOGLE_IOS_CLIENT_ID || '';
  if (googleIos) plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme: 'com.googleusercontent.apps.' + googleIos.replace('.apps.googleusercontent.com', '') }]);
  const androidKey = process.env.GOOGLE_MAPS_ANDROID_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  const iosKey = process.env.GOOGLE_MAPS_IOS_KEY || '';
  plugins.push(['expo-image-picker', { photosPermission: 'Choose a screenshot of your rent payment to send to your PG.', cameraPermission: false, microphonePermission: false }]);
  plugins.push(['react-native-maps', { androidGoogleMapsApiKey: androidKey || undefined, iosGoogleMapsApiKey: iosKey || undefined }]);
  plugins.unshift('./plugins/withFcmManifestFix'); // first in the list = runs last, after the others added theirs
  config.plugins = plugins;
  config.extra = { ...config.extra, iosGoogleMaps: !!iosKey, firebase, googleIos: googleIos || null };
  config.ios.infoPlist = { ...(config.ios.infoPlist || {}), LSApplicationQueriesSchemes: ['comgooglemaps', 'whatsapp', 'tel'], UIBackgroundModes: ['remote-notification'] };
  if (process.env.API_URL) config.extra.apiUrl = process.env.API_URL;
  if (process.env.ANDROID_VERSION_CODE) config.android.versionCode = Number(process.env.ANDROID_VERSION_CODE);
  return config;
};
