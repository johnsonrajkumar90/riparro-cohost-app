import { Alert, Platform } from 'react-native';

export const ask = (title: string, msg: string, yes = 'Yes'): Promise<boolean> => Platform.OS === 'web'
  ? Promise.resolve(globalThis.confirm ? globalThis.confirm(`${title}\n\n${msg}`) : true)
  : new Promise(res => Alert.alert(title, msg, [{ text: 'Cancel', style: 'cancel', onPress: () => res(false) }, { text: yes, onPress: () => res(true) }], { cancelable: true, onDismiss: () => res(false) }));
