
'use client';

import { useState, useEffect } from 'react';
import { MoodEntry } from '../lib/storage';

interface MoodCalendarProps {
  moods: MoodEntry[];
  expanded?: boolean;
}

const MOOD_COLORS = {
  happy: '#fbbf24',
  sad: '#60a5fa',
  angry: '#f87171',
  anxious: '#a78bfa',
  tired: '#6b7280',
  loved: '#f472b6',
  thoughtful: '#34d399',
  confident: '#fb923c'
};

const MOOD_EMOJIS = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  anxious: '😰',
  tired: '😴',
  loved: '🤗',
  thoughtful: '🤔',
  confident: '😎'
};

export default function MoodCalendar({ moods, expanded = false }: MoodCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-7 gap-2">
            {Array(35).fill(0).map((_, i) => (
              <div key={i} className="w-8 h-8 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => null);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getMoodForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return moods.find(mood => mood.date === dateStr);
  };

  const getMoodIntensityColor = (mood: MoodEntry) => {
    const baseColor = MOOD_COLORS[mood.mood as keyof typeof MOOD_COLORS] || '#6b7280';
    const opacity = mood.intensity / 10;
    return `${baseColor}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getMoodStreak = () => {
    if (!isClient) return 0;

    const today = new Date();
    let streak = 0;

    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      if (moods.find(mood => mood.date === dateStr)) {
        if (i === 0 || streak > 0) streak++;
        else break;
      } else if (i === 0) {
        break;
      }
    }

    return streak;
  };

  const getMoodStats = () => {
    const thisMonth = moods.filter(mood => {
      const moodDate = new Date(mood.date);
      return moodDate.getMonth() === month && moodDate.getFullYear() === year;
    });

    const moodCounts = thisMonth.reduce((acc, mood) => {
      acc[mood.mood] = (acc[mood.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const dominantMood = Object.keys(moodCounts).length > 0
      ? Object.entries(moodCounts).reduce((a, b) =>
          moodCounts[a[0]] > moodCounts[b[0]] ? a : b
        )?.[0]
      : null;

    const averageIntensity = thisMonth.length > 0
      ? thisMonth.reduce((sum, mood) => sum + mood.intensity, 0) / thisMonth.length
      : 0;

    return {
      totalEntries: thisMonth.length,
      dominantMood,
      averageIntensity: Math.round(averageIntensity * 10) / 10,
      streak: getMoodStreak()
    };
  };

  const stats = getMoodStats();

  const formatDate = (timestamp: number) => {
    if (!isClient) return '';
    return new Date(timestamp).toLocaleDateString();
  };

  const isToday = (day: number) => {
    if (!isClient) return false;
    return new Date().toDateString() === new Date(year, month, day).toDateString();
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-800">Mood Calendar</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
            >
              <i className="ri-arrow-left-line"></i>
            </button>
            <span className="font-semibold text-gray-800 min-w-[120px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={() => navigateMonth('next')}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
            >
              <i className="ri-arrow-right-line"></i>
            </button>
          </div>
        </div>

        {/* Stats */}
        {expanded && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalEntries}</div>
              <div className="text-sm text-blue-700">Entries</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.streak}</div>
              <div className="text-sm text-green-700">Day Streak</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl">
                {stats.dominantMood ? MOOD_EMOJIS[stats.dominantMood as keyof typeof MOOD_EMOJIS] : '—'}
              </div>
              <div className="text-sm text-purple-700">Dominant</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.averageIntensity || '—'}</div>
              <div className="text-sm text-orange-700">Avg Intensity</div>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(MOOD_EMOJIS).map(([mood, emoji]) => (
            <div key={mood} className="flex items-center gap-1">
              <span>{emoji}</span>
              <span className="capitalize text-gray-600">{mood}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty days */}
          {emptyDays.map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square"></div>
          ))}

          {/* Days with data */}
          {daysArray.map(day => {
            const moodEntry = getMoodForDate(day);
            const todayCheck = isToday(day);

            return (
              <button
                key={day}
                onClick={() => moodEntry && setSelectedEntry(moodEntry)}
                className={`calendar-day aspect-square border rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                  todayCheck
                    ? 'border-indigo-500 bg-indigo-50'
                    : moodEntry
                      ? 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                      : 'border-gray-100 hover:border-gray-200'
                } ${moodEntry ? 'cursor-pointer' : ''}`}
                style={{
                  backgroundColor: moodEntry ? getMoodIntensityColor(moodEntry) : undefined
                }}
              >
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <span className={`${moodEntry ? 'text-white font-bold' : 'text-gray-700'}`}>
                    {day}
                  </span>
                  {moodEntry && (
                    <span className="text-lg leading-none">
                      {MOOD_EMOJIS[moodEntry.mood as keyof typeof MOOD_EMOJIS]}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Recent Moods Timeline */}
        {expanded && moods.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Recent Entries</h4>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {moods
                .sort((a, b) => b.timestamp - a.timestamp)
                .slice(0, 10)
                .map(mood => (
                  <div
                    key={mood.id}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-shrink-0">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl border-2"
                        style={{
                          backgroundColor: MOOD_COLORS[mood.mood as keyof typeof MOOD_COLORS] + '20',
                          borderColor: MOOD_COLORS[mood.mood as keyof typeof MOOD_COLORS]
                        }}
                      >
                        {MOOD_EMOJIS[mood.mood as keyof typeof MOOD_EMOJIS]}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800 capitalize">
                          {mood.mood}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatDate(mood.timestamp)}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Intensity: {mood.intensity}/10
                      </div>
                      {mood.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {mood.tags.slice(0, 3).map(tag => (
                            <span
                              key={tag}
                              className="px-2 py-1 bg-white text-gray-600 rounded-full text-xs"
                            >
                              {tag}
                            </span>
                          ))}
                          {mood.tags.length > 3 && (
                            <span className="px-2 py-1 bg-white text-gray-600 rounded-full text-xs">
                              +{mood.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Selected Entry Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md animate-slide-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Mood Entry</h3>
                <button
                  onClick={() => setSelectedEntry(null)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              <div className="text-center mb-6">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-4xl border-4 mx-auto mb-4"
                  style={{
                    backgroundColor: MOOD_COLORS[selectedEntry.mood as keyof typeof MOOD_COLORS] + '20',
                    borderColor: MOOD_COLORS[selectedEntry.mood as keyof typeof MOOD_COLORS]
                  }}
                >
                  {MOOD_EMOJIS[selectedEntry.mood as keyof typeof MOOD_EMOJIS]}
                </div>
                <h4 className="text-2xl font-bold text-gray-800 capitalize mb-2">
                  {selectedEntry.mood}
                </h4>
                <p className="text-gray-600">
                  {formatDate(selectedEntry.timestamp)} • Intensity: {selectedEntry.intensity}/10
                </p>
              </div>

              {selectedEntry.note && (
                <div className="mb-4">
                  <h5 className="font-medium text-gray-800 mb-2">Note:</h5>
                  <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{selectedEntry.note}</p>
                </div>
              )}

              {selectedEntry.tags.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Tags:</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedEntry.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-sm"
                        style={{
                          backgroundColor: MOOD_COLORS[selectedEntry.mood as keyof typeof MOOD_COLORS] + '20',
                          color: MOOD_COLORS[selectedEntry.mood as keyof typeof MOOD_COLORS]
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
