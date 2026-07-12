import { openDB } from 'idb'; // Run `npm install idb` to use this lightweight wrapper, or use native IndexedDB
import type { Track } from '../types';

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

// Save BOTH the file and metadata object
export const saveTrackToDB = async (track: Track) => {
    const db = await initDB();
    // We separate the file object to safely serialize metadata if needed
    await db.put(STORE_NAME, track, track.id);
};

// Retrieve all tracks stored inside the database at startup
export const getAllTracksFromDB = async (): Promise<Track[]> => {
    const db = await initDB();
    return await db.getAll(STORE_NAME);
};
