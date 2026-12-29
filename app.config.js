// Build-time settings that depend on files and keys you add (see README):
//  - google-services.json / GoogleService-Info.plist (TripArro's Firebase project) → push alerts;
//  - GOOGLE_MAPS_ANDROID_KEY / GOOGLE_MAPS_IOS_KEY → Google Maps (iPhone uses Apple Maps without an iOS key);
//  - API_URL → another Co host address; ANDROID_VERSION_CODE → the Play build number.
const fs = require('fs');
module.exports = ({ config }) => {
  const plugins = [...config.plugins];
  const firebase = { android: fs.existsSync('./google-services.json'), ios: fs.existsSync('./GoogleService-Info.plist') };
  if (firebase.android) config.android.googleServicesFile = './google-services.json';
  if (firebase.ios) config.ios.googleServicesFile = './GoogleService-Info.plist';
  if (firebase.android || firebase.ios) plugins.push('@react-native-firebase/app', '@react-native-firebase/messaging');
  plugins.push(['expo-build-properties', { ios: { useFrameworks: 'static', forceStaticLinking: ['RNFBApp', 'RNFBMessaging'] } }]);
  const androidKey = process.env.GOOGLE_MAPS_ANDROID_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  const iosKey = process.env.GOOGLE_MAPS_IOS_KEY || '';
  plugins.push(['react-native-maps', { androidGoogleMapsApiKey: androidKey || undefined, iosGoogleMapsApiKey: iosKey || undefined }]);
  plugins.unshift('./plugins/withFcmManifestFix'); // first in the list = runs last, after the others added theirs
  config.plugins = plugins;
  config.extra = { ...config.extra, iosGoogleMaps: !!iosKey, firebase };
  config.ios.infoPlist = { ...(config.ios.infoPlist || {}), LSApplicationQueriesSchemes: ['comgooglemaps', 'whatsapp', 'tel'], UIBackgroundModes: ['remote-notification'] };
  if (process.env.API_URL) config.extra.apiUrl = process.env.API_URL;
  if (process.env.ANDROID_VERSION_CODE) config.android.versionCode = Number(process.env.ANDROID_VERSION_CODE);
  return config;
};
