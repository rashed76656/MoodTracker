
export interface MoodEntry {
  id: string;
  date: string;
  mood: string;
  intensity: number;
  tags: string[];
  note: string;
  timestamp: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  tags: string[];
  mood?: string;
  date: string;
  timestamp: number;
  version: number;
}

export interface InspirationCard {
  id: string;
  type: 'text' | 'image' | 'link' | 'audio' | 'video';
  title: string;
  content: string;
  tags: string[];
  color: string;
  pinned: boolean;
  favorited: boolean;
  archived: boolean;
  timestamp: number;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  dueDate?: string;
  subtasks: SubTask[];
  timestamp: number;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  language: string;
  notifications: boolean;
  autoSave: boolean;
}

class Storage {
  private db: IDBDatabase | null = null;
  private isInitialized = false;

  async init() {
    if (this.isInitialized || typeof window === 'undefined') {
      return;
    }

    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('MoodTrackerDB', 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores
        if (!db.objectStoreNames.contains('moods')) {
          db.createObjectStore('moods', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('journal')) {
          db.createObjectStore('journal', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('inspiration')) {
          db.createObjectStore('inspiration', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('tasks')) {
          db.createObjectStore('tasks', { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  // Mood operations
  async saveMood(mood: MoodEntry): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const transaction = this.db.transaction(['moods'], 'readwrite');
    const store = transaction.objectStore('moods');
    store.put(mood);
  }

  async getMoods(): Promise<MoodEntry[]> {
    if (!this.db || typeof window === 'undefined') return [];
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['moods'], 'readonly');
      const store = transaction.objectStore('moods');
      const request = store.getAll();

      request.onsuccess = () => {
        const moods = request.result || [];
        resolve(moods.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Journal operations
  async saveJournalEntry(entry: JournalEntry): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const transaction = this.db.transaction(['journal'], 'readwrite');
    const store = transaction.objectStore('journal');
    store.put(entry);
  }

  async getJournalEntries(): Promise<JournalEntry[]> {
    if (!this.db || typeof window === 'undefined') return [];
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['journal'], 'readonly');
      const store = transaction.objectStore('journal');
      const request = store.getAll();

      request.onsuccess = () => {
        const entries = request.result || [];
        resolve(entries.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Inspiration operations
  async saveInspirationCard(card: InspirationCard): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const transaction = this.db.transaction(['inspiration'], 'readwrite');
    const store = transaction.objectStore('inspiration');
    store.put(card);
  }

  async getInspirationCards(): Promise<InspirationCard[]> {
    if (!this.db || typeof window === 'undefined') return [];
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['inspiration'], 'readonly');
      const store = transaction.objectStore('inspiration');
      const request = store.getAll();

      request.onsuccess = () => {
        const cards = request.result || [];
        resolve(cards.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Task operations
  async saveTask(task: Task): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const transaction = this.db.transaction(['tasks'], 'readwrite');
    const store = transaction.objectStore('tasks');
    store.put(task);
  }

  async getTasks(): Promise<Task[]> {
    if (!this.db || typeof window === 'undefined') return [];
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tasks'], 'readonly');
      const store = transaction.objectStore('tasks');
      const request = store.getAll();

      request.onsuccess = () => {
        const tasks = request.result || [];
        resolve(tasks.sort((a, b) => b.timestamp - a.timestamp));
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Settings operations
  async saveSettings(settings: UserSettings): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    const transaction = this.db.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    store.put({ key: 'userSettings', ...settings });
  }

  async getSettings(): Promise<UserSettings> {
    if (!this.db || typeof window === 'undefined') {
      return {
        theme: 'light' as const,
        language: 'en',
        notifications: true,
        autoSave: true
      };
    }
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['settings'], 'readonly');
      const store = transaction.objectStore('settings');
      const request = store.get('userSettings');

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          const { key, ...settings } = result;
          resolve(settings as UserSettings);
        } else {
          // Return default settings with proper typing
          const defaultSettings: UserSettings = {
            theme: 'light' as const,
            language: 'en',
            notifications: true,
            autoSave: true
          };
          resolve(defaultSettings);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Export data
  async exportData(): Promise<string> {
    if (!this.db || typeof window === 'undefined') return JSON.stringify({});
    
    const [moods, journal, inspiration, tasks, settings] = await Promise.all([
      this.getMoods(),
      this.getJournalEntries(),
      this.getInspirationCards(),
      this.getTasks(),
      this.getSettings()
    ]);

    return JSON.stringify({
      moods,
      journal,
      inspiration,
      tasks,
      settings,
      exportDate: new Date().toISOString()
    }, null, 2);
  }
}

export const storage = new Storage();
