import { SavedCalendarRecord } from '../types/calendar';

const DB_NAME = 'calendra_db';
const DB_VERSION = 1;
const STORE_NAME = 'saved_calendars';
export const WORKING_DRAFT_ID = 'calendra_active_draft';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

function formatStorageError(err: unknown, fallback: string): Error {
  if (err instanceof DOMException && err.name === 'QuotaExceededError') {
    return new Error(
      'Browser storage quota exceeded. Try removing unused photos or replacing very large images.'
    );
  }
  return err instanceof Error ? err : new Error(fallback);
}

/**
 * Saves (inserts or updates) a calendar record in IndexedDB with quota handling.
 */
export async function saveCalendarToDb(
  record: SavedCalendarRecord
): Promise<SavedCalendarRecord> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () =>
      reject(formatStorageError(req.error, 'Failed to save calendar to IndexedDB.'));
    tx.onabort = () =>
      reject(formatStorageError(tx.error, 'Storage transaction aborted.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Persists the user's active working calendar draft across tab switches & browser refreshes.
 */
export async function saveWorkingDraftToDb(
  record: Omit<SavedCalendarRecord, 'id'>
): Promise<void> {
  await saveCalendarToDb({
    ...record,
    id: WORKING_DRAFT_ID,
  });
}

/**
 * Loads the active working draft from IndexedDB if present.
 */
export async function getWorkingDraftFromDb(): Promise<SavedCalendarRecord | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(WORKING_DRAFT_ID);
    req.onsuccess = () => resolve((req.result as SavedCalendarRecord) ?? null);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to load working calendar draft.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Loads all explicitly saved calendars (excluding the internal working draft)
 * ordered newest-updated first.
 */
export async function getAllSavedCalendars(): Promise<SavedCalendarRecord[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = ((req.result as SavedCalendarRecord[]) ?? []).filter(
        (item) => item.id !== WORKING_DRAFT_ID
      );
      list.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      resolve(list);
    };
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to load saved calendars.'));
    tx.oncomplete = () => db.close();
  });
}

/**
 * Deletes a saved calendar record from IndexedDB by ID.
 */
export async function deleteSavedCalendar(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to delete saved calendar.'));
    tx.oncomplete = () => db.close();
  });
}
