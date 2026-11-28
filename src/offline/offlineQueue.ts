import { 
  type OfflineQueueItem, 
  type SyncStatus, 
  QUEUE_ITEM_STATUS,
  type AnalysisRequest,
  type AnalysisResult,
} from '../shared/queue';
import { 
  addQueueItem, 
  updateQueueItem, 
  deleteQueueItem, 
  getQueueItemsByStatus, 
  getAllQueueItems,
  getSyncStatus,
  onOnlineChange,
} from './storage';

const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_BASE = 5000;

type SyncCallback = (status: SyncStatus) => void;
type ItemUpdateCallback = (item: OfflineQueueItem) => void;

let syncInProgress = false;
let syncCallbacks: SyncCallback[] = [];
let itemUpdateCallbacks: ItemUpdateCallback[] = [];
let onlineUnsubscribe: (() => void) | null = null;

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function notifySyncCallbacks(): void {
  getSyncStatus().then(status => {
    syncCallbacks.forEach(cb => cb(status));
  });
}

function notifyItemUpdate(item: OfflineQueueItem): void {
  itemUpdateCallbacks.forEach(cb => cb(item));
}

export function onSyncStatusChange(callback: SyncCallback): () => void {
  syncCallbacks.push(callback);
  getSyncStatus().then(callback);
  
  return () => {
    const index = syncCallbacks.indexOf(callback);
    if (index > -1) syncCallbacks.splice(index, 1);
  };
}

export function onQueueItemUpdate(callback: ItemUpdateCallback): () => void {
  itemUpdateCallbacks.push(callback);
  
  return () => {
    const index = itemUpdateCallbacks.indexOf(callback);
    if (index > -1) itemUpdateCallbacks.splice(index, 1);
  };
}

export async function enqueueForSync(
  request: AnalysisRequest,
  localResult: AnalysisResult
): Promise<OfflineQueueItem> {
  const now = new Date().toISOString();
  
  const queueItem: OfflineQueueItem = {
    id: generateId(),
    request,
    localResult,
    status: QUEUE_ITEM_STATUS.PENDING,
    createdAt: now,
    updatedAt: now,
    attempts: 0,
  };
  
  await addQueueItem(queueItem);
  notifySyncCallbacks();
  notifyItemUpdate(queueItem);
  
  if (isOnline()) {
    scheduleSync();
  }
  
  return queueItem;
}

export async function getPendingItems(): Promise<OfflineQueueItem[]> {
  return getQueueItemsByStatus(QUEUE_ITEM_STATUS.PENDING);
}

export async function getSyncingItems(): Promise<OfflineQueueItem[]> {
  return getQueueItemsByStatus(QUEUE_ITEM_STATUS.SYNCING);
}

export async function getFailedItems(): Promise<OfflineQueueItem[]> {
  return getQueueItemsByStatus(QUEUE_ITEM_STATUS.FAILED);
}

export async function getQueueStatus(): Promise<SyncStatus> {
  return getSyncStatus();
}

export async function retryFailedItems(): Promise<void> {
  const failedItems = await getFailedItems();
  
  for (const item of failedItems) {
    const updatedItem: OfflineQueueItem = {
      ...item,
      status: QUEUE_ITEM_STATUS.PENDING,
      attempts: 0,
      lastError: undefined,
      updatedAt: new Date().toISOString(),
    };
    
    await updateQueueItem(updatedItem);
    notifyItemUpdate(updatedItem);
  }
  
  notifySyncCallbacks();
  scheduleSync();
}

export async function removeSyncedItems(): Promise<void> {
  const allItems = await getAllQueueItems();
  const syncedItems = allItems.filter(i => i.status === QUEUE_ITEM_STATUS.SYNCED);
  
  for (const item of syncedItems) {
    await deleteQueueItem(item.id);
  }
  
  notifySyncCallbacks();
}

export function scheduleSync(): void {
  if (syncInProgress || !isOnline()) return;
  
  syncInProgress = true;
  performSync().finally(() => {
    syncInProgress = false;
    notifySyncCallbacks();
  });
}

async function performSync(): Promise<void> {
  const pendingItems = await getPendingItems();
  
  if (pendingItems.length === 0) return;
  
  for (const item of pendingItems) {
    if (!isOnline()) break;
    
    const syncingItem: OfflineQueueItem = {
      ...item,
      status: QUEUE_ITEM_STATUS.SYNCING,
      attempts: item.attempts + 1,
      updatedAt: new Date().toISOString(),
    };
    
    await updateQueueItem(syncingItem);
    notifyItemUpdate(syncingItem);
    notifySyncCallbacks();
    
    try {
      const aiResult = await callAIAPI(item.request, item.localResult);
      
      const syncedItem: OfflineQueueItem = {
        ...syncingItem,
        status: QUEUE_ITEM_STATUS.SYNCED,
        aiResult,
        updatedAt: new Date().toISOString(),
      };
      
      await updateQueueItem(syncedItem);
      notifyItemUpdate(syncedItem);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      
      if (syncingItem.attempts >= MAX_RETRY_ATTEMPTS) {
        const failedItem: OfflineQueueItem = {
          ...syncingItem,
          status: QUEUE_ITEM_STATUS.FAILED,
          lastError: errorMessage,
          updatedAt: new Date().toISOString(),
        };
        
        await updateQueueItem(failedItem);
        notifyItemUpdate(failedItem);
      } else {
        const retryItem: OfflineQueueItem = {
          ...syncingItem,
          status: QUEUE_ITEM_STATUS.PENDING,
          lastError: errorMessage,
          updatedAt: new Date().toISOString(),
        };
        
        await updateQueueItem(retryItem);
        notifyItemUpdate(retryItem);
        
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_BASE * syncingItem.attempts));
      }
    }
  }
  
  notifySyncCallbacks();
}

async function callAIAPI(request: AnalysisRequest, localResult: AnalysisResult): Promise<AnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, localResult }),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erreur réseau' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error?.message || 'Erreur API');
  }
  
  return data.data;
}

function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

export function initOfflineQueue(): void {
  if (onlineUnsubscribe) return;
  
  onlineUnsubscribe = onOnlineChange((online) => {
    if (online) {
      scheduleSync();
    }
    notifySyncCallbacks();
  });
  
  if (isOnline()) {
    scheduleSync();
  }
}

export function destroyOfflineQueue(): void {
  if (onlineUnsubscribe) {
    onlineUnsubscribe();
    onlineUnsubscribe = null;
  }
  syncCallbacks = [];
  itemUpdateCallbacks = [];
}