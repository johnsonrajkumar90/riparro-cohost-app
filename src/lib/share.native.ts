import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { SITE, getToken } from './api';

export const canShareFiles = true;

export async function shareFile(path: string, name: string, mimeType: string) {
  const t = getToken();
  const dest = new File(Paths.cache, name);
  const f = await File.downloadFileAsync(`${SITE}/api/app${path}`, dest, { headers: { ...(t ? { Authorization: `Bearer ${t}` } : {}), Accept: mimeType }, idempotent: true });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this phone.');
  await Sharing.shareAsync(f.uri, { mimeType, dialogTitle: name });
}
