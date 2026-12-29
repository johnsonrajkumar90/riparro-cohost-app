// expo-notifications and @react-native-firebase/messaging both declare Firebase's default notification channel,
// colour and icon. Ours (the "cohost" channel, TripArro red, the app's icon) must win: mark them tools:replace.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withFcmManifestFix(config) {
  return withAndroidManifest(config, cfg => {
    const m = cfg.modResults.manifest;
    m.$ = m.$ || {};
    m.$['xmlns:tools'] = m.$['xmlns:tools'] || 'http://schemas.android.com/tools';
    const app = (m.application || [])[0];
    for (const md of (app && app['meta-data']) || []) {
      const name = md.$['android:name'] || '';
      if (!name.startsWith('com.google.firebase.messaging.default_notification_')) continue;
      md.$['tools:replace'] = md.$['android:value'] !== undefined ? 'android:value' : 'android:resource';
    }
    return cfg;
  });
};
