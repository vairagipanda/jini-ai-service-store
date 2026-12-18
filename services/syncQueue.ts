import { GOOGLE_SCRIPT_URL } from '../constants';

export interface QueuedMutation {
  id: string;
  action: string;
  payload: any;
  createdAt: string;
  retries: number;
}

export interface SyncStatus {
  online: boolean;
  pendingCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
}

const QUEUE_KEY = 'jini_sync_queue_v1';
const LAST_SYNC_KEY = 'jini_last_sync_v1';

type Listener = (status: SyncStatus) => void;
const listeners = new Set<Listener>();

let isFlushing = false;

function readQueue(): QueuedMutation[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueuedMutation[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.warn('Failed to persist sync queue:', e);
  }
  notify();
}

export function getSyncStatus(): SyncStatus {
  return {
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    pendingCount: readQueue().length,
    isSyncing: isFlushing,
    lastSyncedAt: localStorage.getItem(LAST_SYNC_KEY)
  };
}

function notify() {
  const status = getSyncStatus();
  listeners.forEach(fn => fn(status));
}

export function subscribeSyncStatus(fn: Listener): () => void {
  listeners.add(fn);
  fn(getSyncStatus());
  return () => listeners.delete(fn);
}

export function enqueueMutation(action: string, payload: any): QueuedMutation {
  const queue = readQueue();
  const item: QueuedMutation = {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    action,
    payload,
    createdAt: new Date().toISOString(),
    retries: 0
  };
  queue.push(item);
  writeQueue(queue);

  if (typeof navigator === 'undefined' || navigator.onLine) {
    void flushSyncQueue();
  }
  return item;
}

export async function flushSyncQueue(): Promise<void> {
  if (isFlushing) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    notify();
    return;
  }
  if (!GOOGLE_SCRIPT_URL) return;

  const initialQueue = readQueue();
  if (initialQueue.length === 0) return;

  isFlushing = true;
  notify();

  try {
    while (true) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) break;
      const currentQueue = readQueue();
      if (currentQueue.length === 0) break;

      const head = currentQueue[0];
      try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: head.action, ...head.payload })
        });

        const json = await response.json();
        if (json && json.success) {
          // Confirmed saved to Google Drive JSON -> clean from queue cache
          const updated = readQueue().filter(item => item.id !== head.id);
          localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
          writeQueue(updated);
        } else {
          // Server rejected or returned error; increment retry & stop batch
          const updated = readQueue().map(item =>
            item.id === head.id ? { ...item, retries: item.retries + 1 } : item
          );
          writeQueue(updated);
          break;
        }
      } catch {
        // Network disconnected or blocked; keep in queue cache for next online event
        break;
      }
    }
  } finally {
    isFlushing = false;
    notify();
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    notify();
    void flushSyncQueue();
  });
  window.addEventListener('offline', () => {
    notify();
  });
  // Attempt flush on startup if any items remained queued from an earlier offline session
  setTimeout(() => {
    void flushSyncQueue();
  }, 1500);
}
