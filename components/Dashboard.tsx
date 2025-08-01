
'use client';

import { useState, useEffect } from 'react';
import { storage, MoodEntry, JournalEntry, InspirationCard, Task, UserSettings } from '../lib/storage';
import MoodSelector from './MoodSelector';
import JournalEditor from './JournalEditor';
import InspirationBoard from './InspirationBoard';
import TaskManager from './TaskManager';
import MoodCalendar from './MoodCalendar';
import Analytics from './Analytics';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('mood');
  const [isInitialized, setIsInitialized] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);

  // Mood tracking state
  const [selectedMood, setSelectedMood] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [moodTags, setMoodTags] = useState<string[]>([]);
  const [moodNote, setMoodNote] = useState('');

  // Data states
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [inspirationCards, setInspirationCards] = useState<InspirationCard[]>([]);
  const [tasks, setTasks] = useState<Task[]>( []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      initializeApp();
    }
  }, [mounted]);

  const initializeApp = async () => {
    try {
      await storage.init();
      const userSettings = await storage.getSettings();
      setSettings(userSettings);

      // Load all data
      const [moodData, journalData, inspirationData, taskData] = await Promise.all([
        storage.getMoods(),
        storage.getJournalEntries(),
        storage.getInspirationCards(),
        storage.getTasks()
      ]);

      setMoods(moodData);
      setJournalEntries(journalData);
      setInspirationCards(inspirationData);
      setTasks(taskData);

      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize app:', error);
    }
  };

  const handleSaveMood = async () => {
    if (!selectedMood) return;

    const timestamp = Date.now();
    const moodEntry: MoodEntry = {
      id: timestamp.toString(),
      date: new Date(timestamp).toISOString().split('T')[0],
      mood: selectedMood,
      intensity,
      tags: moodTags,
      note: moodNote,
      timestamp
    };

    await storage.saveMood(moodEntry);
    setMoods([...moods, moodEntry]);

    // Reset form
    setSelectedMood('');
    setIntensity(5);
    setMoodTags([]);
    setMoodNote('');

    // Show success notification
    showNotification('Mood saved successfully! ');
  };

  const showNotification = (message: string) => {
    if (typeof window === 'undefined') return;

    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  };

  const toggleTheme = async () => {
    if (!settings) return;

    const newTheme = settings.theme === 'light' ? 'dark' : 'light';
    const updatedSettings = { ...settings, theme: newTheme };

    await storage.saveSettings(updatedSettings);
    setSettings(updatedSettings);

    // Apply theme to document
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-theme', newTheme);
    }
  };

  // Don't render anything until mounted to prevent hydration issues
  if (!mounted || !isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Loading your mood sanctuary...</h2>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'mood', name: 'Mood', icon: 'ri-emotion-line', color: 'from-pink-500 to-rose-500' },
    { id: 'journal', name: 'Journal', icon: 'ri-book-open-line', color: 'from-blue-500 to-cyan-500' },
    { id: 'inspiration', name: 'Inspiration', icon: 'ri-lightbulb-line', color: 'from-yellow-500 to-orange-500' },
    { id: 'tasks', name: 'Tasks', icon: 'ri-task-line', color: 'from-green-500 to-emerald-500' },
    { id: 'calendar', name: 'Calendar', icon: 'ri-calendar-line', color: 'from-purple-500 to-indigo-500' },
    { id: 'analytics', name: 'Analytics', icon: 'ri-bar-chart-line', color: 'from-indigo-500 to-blue-500' }
  ];

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      settings?.theme === 'dark'
        ? 'bg-gradient-to-br from-gray-900 to-purple-900'
        : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'
    }`}>
      {/* Header - Fixed positioning with proper z-index */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 z-50">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="ri-emotion-happy-line text-white text-xl w-5 h-5 flex items-center justify-center"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-['Pacifico']">
                  MoodTracker Pro
                </h1>
                <p className="text-sm text-gray-500">Your personal wellness companion</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
              >
                <i className={`${settings?.theme === 'dark' ? 'ri-sun-line' : 'ri-moon-line'} text-gray-600 w-5 h-5 flex items-center justify-center`}></i>
              </button>
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">U</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs - Fixed positioning below header */}
      <div className="fixed top-16 left-0 right-0 bg-white/50 backdrop-blur-sm border-b border-gray-200/50 z-40">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 py-4 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 whitespace-nowrap flex-shrink-0 ${
                  activeTab === tab.id
                    ? `bg-gradient-to-r ${tab.color} text-white shadow-lg transform scale-105`
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <i className={`${tab.icon} text-lg w-5 h-5 flex items-center justify-center`}></i>
                <span className="font-medium">{tab.name}</span>
                {activeTab === tab.id && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rounded-full"></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content - Proper padding to account for fixed headers */}
      <main className="pt-32 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-in">
            {activeTab === 'mood' && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <MoodSelector
                    selectedMood={selectedMood}
                    onMoodSelect={setSelectedMood}
                    intensity={intensity}
                    onIntensityChange={setIntensity}
                    tags={moodTags}
                    onTagsChange={setMoodTags}
                  />

                  {/* Quick Note */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Quick note (optional)
                    </label>
                    <textarea
                      value={moodNote}
                      onChange={(e) => setMoodNote(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="What's on your mind?"
                    />
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-sm text-gray-500">
                        {moodNote.length}/500 characters
                      </span>
                      <button
                        onClick={handleSaveMood}
                        disabled={!selectedMood}
                        className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap ${
                          selectedMood
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 shadow-lg'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        Save Mood Entry
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <MoodCalendar moods={moods} />
                </div>
              </div>
            )}

            {activeTab === 'journal' && (
              <div className="max-w-4xl mx-auto">
                <JournalEditor
                  entries={journalEntries}
                  onSave={async (entry) => {
                    await storage.saveJournalEntry(entry);
                    setJournalEntries([...journalEntries.filter(e => e.id !== entry.id), entry]);
                  }}
                />
              </div>
            )}

            {activeTab === 'inspiration' && (
              <div className="max-w-6xl mx-auto">
                <InspirationBoard
                  cards={inspirationCards}
                  onSave={async (card) => {
                    await storage.saveInspirationCard(card);
                    setInspirationCards([...inspirationCards.filter(c => c.id !== card.id), card]);
                  }}
                />
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="max-w-5xl mx-auto">
                <TaskManager
                  tasks={tasks}
                  onSave={async (task) => {
                    await storage.saveTask(task);
                    setTasks([...tasks.filter(t => t.id !== task.id), task]);
                  }}
                />
              </div>
            )}

            {activeTab === 'calendar' && (
              <div className="max-w-5xl mx-auto">
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
                  <MoodCalendar moods={moods} expanded={true} />
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="max-w-6xl mx-auto">
                <Analytics moods={moods} journalEntries={journalEntries} tasks={tasks} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
