// Backup lokal ke folder pilihan operator (Chrome/Edge, File System Access API).
// Browser gak bisa nulis diam-diam ke C:\ — operator pilih folder sekali lewat picker.

const DB_NAME = 'srr-backup';
const STORE = 'kv';
const DIR_KEY = 'dir';
const ROOT_FOLDER = 'Self-Reflecting-Room';
const REC_FOLDER = 'recordings';

export const supportsLocalBackup =
  typeof window !== 'undefined' && 'showDirectoryPicker' in window;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadBackupHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(DIR_KEY);
      req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function storeBackupHandle(handle: FileSystemDirectoryHandle) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(handle, DIR_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function pickBackupDir(): Promise<FileSystemDirectoryHandle | null> {
  if (!supportsLocalBackup) return null;
  try {
    const handle = await window.showDirectoryPicker({ id: 'srr-backup', mode: 'readwrite' });
    await storeBackupHandle(handle);
    return handle;
  } catch {
    return null; // user batal
  }
}

export async function ensureBackupPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  try {
    if ((await handle.queryPermission({ mode: 'readwrite' })) === 'granted') return true;
    return (await handle.requestPermission({ mode: 'readwrite' })) === 'granted';
  } catch {
    return false;
  }
}

export async function getReadyBackupDir(): Promise<FileSystemDirectoryHandle | null> {
  const handle = await loadBackupHandle();
  if (!handle) return null;
  try {
    return (await handle.queryPermission({ mode: 'readwrite' })) === 'granted' ? handle : null;
  } catch {
    return null;
  }
}

function safeLabel(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
}

export async function writeLocalBackup(
  dir: FileSystemDirectoryHandle,
  blob: Blob,
  ext: string,
  meta: { name?: string | null; instagram?: string | null; durationMs: number; userId: string },
): Promise<string> {
  const root = await dir.getDirectoryHandle(ROOT_FOLDER, { create: true });
  const folder = await root.getDirectoryHandle(REC_FOLDER, { create: true });

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const label = safeLabel(meta.instagram || meta.name || '') || 'anonym';
  const base = `${stamp}_${label}_${crypto.randomUUID().slice(0, 6)}`;

  const videoName = `${base}.${ext}`;
  const videoFile = await folder.getFileHandle(videoName, { create: true });
  const vw = await videoFile.createWritable();
  await vw.write(blob);
  await vw.close();

  const ig = meta.instagram?.trim() ? `@${meta.instagram.trim().replace(/^@+/, '')}` : '-';
  const info = [
    'Self-Reflecting Room — backup lokal',
    `Waktu     : ${now.toLocaleString('id-ID')}`,
    `Nama      : ${meta.name?.trim() || '-'}`,
    `Instagram : ${ig}`,
    `Durasi    : ${(meta.durationMs / 1000).toFixed(1)} detik`,
    `User      : ${meta.userId}`,
    `Video     : ${videoName}`,
    '',
  ].join('\n');
  const txtFile = await folder.getFileHandle(`${base}.txt`, { create: true });
  const tw = await txtFile.createWritable();
  await tw.write(info);
  await tw.close();

  return `${ROOT_FOLDER}/${REC_FOLDER}/${videoName}`;
}