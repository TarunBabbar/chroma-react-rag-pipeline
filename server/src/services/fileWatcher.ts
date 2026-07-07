import chokidar from 'chokidar';
import path from 'path';
import { config } from '../config';
import { eventBus } from './eventBus';

let watcher: chokidar.FSWatcher | null = null;
const DEBOUNCE_MS = 1000;
const pendingFiles = new Map<string, NodeJS.Timeout>();

export function startFileWatcher(onNewFile: (filePath: string) => void): void {
  if (watcher) return;

  console.log(`[FileWatcher] Watching ${config.dataDir} for PDF/DOC/DOCX files...`);

  watcher = chokidar.watch(['*.pdf', '*.doc', '*.docx'], {
    cwd: config.dataDir,
    ignored: /(^|[\/\\])\../,
    persistent: true,
    ignoreInitial: false,
  });

  watcher.on('add', (relativePath) => {
    const absolutePath = path.resolve(config.dataDir, relativePath);
    console.log(`[FileWatcher] Detected: ${relativePath}`);

    // Debounce — wait for file to finish writing
    if (pendingFiles.has(absolutePath)) {
      clearTimeout(pendingFiles.get(absolutePath)!);
    }

    const timeout = setTimeout(() => {
      pendingFiles.delete(absolutePath);
      eventBus.emitIngestEvent({
        fileName: path.basename(absolutePath),
        stage: 'file-detected',
        progress: 0,
      });
      onNewFile(absolutePath);
    }, DEBOUNCE_MS);

    pendingFiles.set(absolutePath, timeout);
  });

  watcher.on('error', (err) => {
    console.error('[FileWatcher] Error:', err);
  });
}

export function stopFileWatcher(): void {
  if (watcher) {
    watcher.close();
    watcher = null;
  }
  for (const timeout of pendingFiles.values()) {
    clearTimeout(timeout);
  }
  pendingFiles.clear();
}
