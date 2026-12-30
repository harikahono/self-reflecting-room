import { useCallback, useEffect, useState } from 'react';
import {
  supportsLocalBackup,
  loadBackupHandle,
  pickBackupDir,
  ensureBackupPermission,
} from '@/lib/localBackup';

type State = 'loading' | 'unsupported' | 'none' | 'prompt' | 'ready';

// kontrol buat operator: pilih/izinkan folder backup lokal di device
export default function BackupFolderButton({ className = '' }: { className?: string }) {
  const [state, setState] = useState<State>('loading');
  const [folderName, setFolderName] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supportsLocalBackup) {
        if (active) setState('unsupported');
        return;
      }
      const handle = await loadBackupHandle();
      if (!active) return;
      if (!handle) {
        setState('none');
        return;
      }
      setFolderName(handle.name || 'folder');
      try {
        const perm = await handle.queryPermission({ mode: 'readwrite' });
        if (!active) return;
        setState(perm === 'granted' ? 'ready' : 'prompt');
      } catch {
        if (active) setState('prompt');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const onClick = useCallback(async () => {
    if (state === 'none') {
      const handle = await pickBackupDir();
      if (handle) {
        setFolderName(handle.name || 'folder');
        setState('ready');
      }
    } else if (state === 'prompt') {
      const handle = await loadBackupHandle();
      if (!handle) {
        setState('none');
        return;
      }
      const ok = await ensureBackupPermission(handle);
      if (ok) setState('ready');
    }
  }, [state]);

  if (state === 'loading') return null;

  if (state === 'unsupported') {
    return <span className={className}>Backup lokal butuh Chrome / Edge</span>;
  }

  if (state === 'ready') {
    return (
      <span className={className} title="Backup lokal aktif">
        Backup lokal: {folderName} ✓
      </span>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {state === 'prompt' ? 'Izinkan backup lokal' : 'Pilih folder backup lokal'}
    </button>
  );
}