// utils/perf.js
import RNFS from 'react-native-fs';

const logs = [];

export function perfEvent(name, meta = {}) {
  const entry = { name, ts: Date.now(), meta };
  logs.push(entry);
  if (__DEV__) {
    console.log('[PERF]', entry);
  }
}

export async function flushPerfLogs() {
  try {
    // CachesDirectoryPath tersedia di iOS & Android
    const dir = RNFS.CachesDirectoryPath || RNFS.DocumentDirectoryPath;
    const path = `${dir}/perf_${Date.now()}.json`;

    await RNFS.writeFile(path, JSON.stringify(logs, null, 2), 'utf8');
    console.log('Perf logs saved to', path); // Catatan: path tidak memakai prefix file://
    return path;
  } catch (e) {
    console.error('Error saving perf logs', e);
    throw e;
  }
}