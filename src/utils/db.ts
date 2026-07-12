import { openDB } from 'idb'; // Run `npm install idb` to use this lightweight wrapper, or use native IndexedDB

const DB_NAME = 'OmniVideoDB';
const STORE_NAME = 'mediaFiles';

export const initDB = async () => {
    return openDB(DB_NAME, 1, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        },
    });
};

// Save the raw File blob to disk associated with its track ID
export const saveFileToDB = async (id: string, file: File) => {
    const db = await initDB();
    await db.put(STORE_NAME, file, id);
};

// Retrieve the raw File blob from disk
export const getFileFromDB = async (id: string): Promise<File | null> => {
    const db = await initDB();
    const file = await db.get(STORE_NAME, id);
    return file || null;
};
