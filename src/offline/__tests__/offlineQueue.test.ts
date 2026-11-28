import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
  enqueueForSync, 
  getPendingItems, 
  getSyncingItems, 
  getFailedItems,
  getQueueStatus,
  retryFailedItems,
  removeSyncedItems,
  initOfflineQueue,
  destroyOfflineQueue,
  onSyncStatusChange,
  onQueueItemUpdate,
} from '../offlineQueue';
import { QUEUE_ITEM_STATUS } from '../../shared/queue';

// Mock IndexedDB
const mockDB = {
  objectStoreNames: { contains: vi.fn().mockReturnValue(true) },
  transaction: vi.fn().mockReturnValue({
    objectStore: vi.fn().mockReturnValue({
      get: vi.fn(),
      getAll: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      clear: vi.fn(),
      index: vi.fn().mockReturnValue({
        getAll: vi.fn(),
      }),
    }),
  }),
  close: vi.fn(),
};

const mockIndexedDB = {
  open: vi.fn().mockImplementation(() => ({
    onsuccess: null,
    onerror: null,
    onupgradeneeded: null,
    result: mockDB,
  })),
};

vi.stubGlobal('indexedDB', mockIndexedDB);
vi.stubGlobal('navigator', { onLine: true });
vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
vi.stubGlobal('crypto', { randomUUID: vi.fn().mockReturnValue('test-uuid-123') });

describe('offlineQueue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    destroyOfflineQueue();
  });

  afterEach(() => {
    destroyOfflineQueue();
  });

  it('should enqueue item for sync', async () => {
    const request = { id: 'req-1', type: 'sms', content: 'test', metadata: { timestamp: new Date().toISOString() } };
    const localResult = { requestId: 'req-1', verdict: 'doute', source: 'local', confidence: 0.7, summary: 'test', reasons: [], signals: [], recommendations: [], officialCheckReminder: 'test', analyzedAt: new Date().toISOString() };
    
    const item = await enqueueForSync(request, localResult);
    expect(item.id).toBeDefined();
    expect(item.status).toBe(QUEUE_ITEM_STATUS.PENDING);
    expect(item.request).toBe(request);
    expect(item.localResult).toBe(localResult);
  });

  it('should get pending items', async () => {
    const items = await getPendingItems();
    expect(Array.isArray(items)).toBe(true);
  });

  it('should get syncing items', async () => {
    const items = await getSyncingItems();
    expect(Array.isArray(items)).toBe(true);
  });

  it('should get failed items', async () => {
    const items = await getFailedItems();
    expect(Array.isArray(items)).toBe(true);
  });

  it('should get queue status', async () => {
    const status = await getQueueStatus();
    expect(status).toHaveProperty('isOnline');
    expect(status).toHaveProperty('pendingCount');
    expect(status).toHaveProperty('syncingCount');
    expect(status).toHaveProperty('failedCount');
  });

  it('should subscribe to sync status changes', () => {
    const callback = vi.fn();
    const unsubscribe = onSyncStatusChange(callback);
    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });

  it('should subscribe to queue item updates', () => {
    const callback = vi.fn();
    const unsubscribe = onQueueItemUpdate(callback);
    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });

  it('should init offline queue', () => {
    expect(() => initOfflineQueue()).not.toThrow();
  });

  it('should destroy offline queue', () => {
    initOfflineQueue();
    expect(() => destroyOfflineQueue()).not.toThrow();
  });
});