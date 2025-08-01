
'use client';

import { useMemo } from 'react';
import { MoodEntry, JournalEntry, Task } from '../lib/storage';

interface AnalyticsProps {
  moods: MoodEntry[];
  journalEntries: JournalEntry[];
  tasks: Task[];
}

export default function Analytics({ moods, journalEntries, tasks }: AnalyticsProps) {
  const analytics = useMemo(() => {
    // Mood analytics
    const moodCounts = moods.reduce((acc, mood) => {
      acc[mood.mood] = (acc[mood.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const averageIntensity = moods.length > 0 
      ? moods.reduce((sum, mood) => sum + mood.intensity, 0) / moods.length 
      : 0;

    // Weekly mood trends (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const weeklyTrends = last7Days.map(date => {
      const dayMoods = moods.filter(mood => mood.date === date);
      const avgIntensity = dayMoods.length > 0 
        ? dayMoods.reduce((sum, mood) => sum + mood.intensity, 0) / dayMoods.length
        : 0;
      return {
        date,
        intensity: Math.round(avgIntensity * 10) / 10,
        count: dayMoods.length
      };
    });

    // Task completion analytics
    const completedTasks = tasks.filter(task => task.completed).length;
    const taskCompletionRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

    const priorityStats = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Journal analytics
    const totalWords = journalEntries.reduce((sum, entry) => 
      sum + entry.content.split(' ').length, 0
    );

    const avgWordsPerEntry = journalEntries.length > 0 
      ? Math.round(totalWords / journalEntries.length) 
      : 0;

    // Common tags across all data
    const allTags = [
      ...moods.flatMap(m => m.tags),
      ...journalEntries.flatMap(j => j.tags),
      ...tasks.flatMap(t => t.tags)
    ];

    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topTags = Object.entries(tagCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    return {
      moodCounts,
      averageIntensity: Math.round(averageIntensity * 10) / 10,
      weeklyTrends,
      taskCompletionRate: Math.round(taskCompletionRate),
      priorityStats,
      totalWords,
      avgWordsPerEntry,
      topTags
    };
  }, [moods, journalEntries, tasks]);

  const moodEmojis = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    anxious: '😰',
    tired: '😴',
    loved: '🤗',
    thoughtful: '🤔',
    confident: '😎'
  };

  const moodColors = {
    happy: '#fbbf24',
    sad: '#60a5fa',
    angry: '#f87171',
    anxious: '#a78bfa',
    tired: '#6b7280',
    loved: '#f472b6',
    thoughtful: '#34d399',
    confident: '#fb923c'
  };

  const getInsights = () => {
    const insights = [];
    
    if (analytics.averageIntensity > 7) {
      insights.push({
        type: 'positive',
        message: 'Your mood intensity is consistently high! You seem to be experiencing emotions deeply.',
        icon: '🌟'
      });
    }
    
    if (analytics.taskCompletionRate > 80) {
      insights.push({
        type: 'achievement',
        message: 'Excellent task completion rate! You\'re staying on top of your goals.',
        icon: '🏆'
      });
    }
    
    if (analytics.avgWordsPerEntry > 100) {
      insights.push({
        type: 'reflection',
        message: 'You\'re writing thoughtful journal entries. Self-reflection is a powerful tool!',
        icon: '📝'
      });
    }

    const recentMoods = moods.slice(-7);
    const positiveRecentMoods = recentMoods.filter(m => ['happy', 'loved', 'confident'].includes(m.mood));
    if (positiveRecentMoods.length >= recentMoods.length * 0.6) {
      insights.push({
        type: 'wellbeing',
        message: 'Your recent mood trend shows positive emotions. Keep up the great work!',
        icon: '💚'
      });
    }

    return insights;
  };

  const insights = getInsights();

  return (
    <div className="space-y-8 max-w-full overflow-hidden">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">Insights into your mood, productivity, and wellbeing patterns</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-600">Total Mood Entries</p>
              <p className="text-3xl font-bold text-blue-600">{moods.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-emotion-line text-blue-600 text-xl"></i>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Average intensity: {analytics.averageIntensity}/10</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-600">Task Completion</p>
              <p className="text-3xl font-bold text-green-600">{analytics.taskCompletionRate}%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-check-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">{tasks.filter(t => t.completed).length} of {tasks.length} completed</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-600">Journal Entries</p>
              <p className="text-3xl font-bold text-purple-600">{journalEntries.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-book-line text-purple-600 text-xl"></i>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Avg {analytics.avgWordsPerEntry} words per entry</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-600">Total Words</p>
              <p className="text-3xl font-bold text-orange-600">{analytics.totalWords.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-file-text-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Written in journals</p>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <i className="ri-lightbulb-line"></i>
            Personal Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0">{insight.icon}</span>
                  <p className="text-sm leading-relaxed">{insight.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Mood Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Mood Distribution</h3>
          
          {Object.keys(analytics.moodCounts).length === 0 ? (
            <div className="text-center py-8">
              <i className="ri-emotion-line text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">No mood data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(analytics.moodCounts)
                .sort(([,a], [,b]) => b - a)
                .map(([mood, count]) => {
                  const percentage = (count / moods.length) * 100;
                  return (
                    <div key={mood} className="flex items-center gap-4">
                      <div className="flex items-center gap-2 w-24 flex-shrink-0">
                        <span className="text-xl">
                          {moodEmojis[mood as keyof typeof moodEmojis] || '😐'}
                        </span>
                        <span className="text-sm font-medium text-gray-700 capitalize truncate">
                          {mood}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                          <div 
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${percentage}%`,
                              backgroundColor: moodColors[mood as keyof typeof moodColors] || '#6b7280'
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{count} entries</span>
                          <span>{Math.round(percentage)}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Weekly Mood Trend */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">7-Day Mood Intensity</h3>
          
          {analytics.weeklyTrends.every(day => day.count === 0) ? (
            <div className="text-center py-8">
              <i className="ri-line-chart-line text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">No recent mood data</p>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.weeklyTrends.map((day) => {
                const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' });
                const intensity = day.intensity || 0;
                
                return (
                  <div key={day.date} className="flex items-center gap-4">
                    <div className="w-12 text-sm font-medium text-gray-600 flex-shrink-0">
                      {dayName}
                    </div>
                    
                    <div className="flex-1 flex items-center gap-2 min-w-0">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${(intensity / 10) * 100}%` }}
                        ></div>
                      </div>
                      
                      <div className="w-12 text-sm text-gray-600 text-right flex-shrink-0">
                        {intensity > 0 ? `${intensity}` : '—'}
                      </div>
                      
                      <div className="w-8 text-xs text-gray-400 flex-shrink-0">
                        {day.count > 0 && `(${day.count})`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Task Priority Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Task Priorities</h3>
          
          {Object.keys(analytics.priorityStats).length === 0 ? (
            <div className="text-center py-8">
              <i className="ri-task-line text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">No tasks available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {[ 
                { key: 'high', label: 'High Priority', color: '#ef4444', icon: '🔥' },
                { key: 'medium', label: 'Medium Priority', color: '#f59e0b', icon: '⚡' },
                { key: 'low', label: 'Low Priority', color: '#10b981', icon: '🌱' }
              ].map(priority => {
                const count = analytics.priorityStats[priority.key] || 0;
                const percentage = tasks.length > 0 ? (count / tasks.length) * 100 : 0;
                
                return (
                  <div key={priority.key} className="flex items-center gap-4">
                    <div className="flex items-center gap-2 w-32 flex-shrink-0">
                      <span>{priority.icon}</span>
                      <span className="text-sm font-medium text-gray-700">
                        {priority.label}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                        <div 
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: priority.color
                          }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{count} tasks</span>
                        <span>{Math.round(percentage)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Tags */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Most Used Tags</h3>
          
          {analytics.topTags.length === 0 ? (
            <div className="text-center py-8">
              <i className="ri-price-tag-line text-4xl text-gray-300 mb-4"></i>
              <p className="text-gray-500">No tags used yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.topTags.map(([tag, count], index) => (
                <div key={tag} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-6 h-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-800 truncate">{tag}</span>
                  </div>
                  <span className="text-sm text-gray-600 flex-shrink-0">{count} uses</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Data Section */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-gray-800">Data Management</h3>
            <p className="text-gray-600">Export or backup your mood tracking data</p>
          </div>
          
          <div className="flex gap-3 flex-shrink-0">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
              <i className="ri-download-line mr-2"></i>
              Export Data
            </button>
            <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap">
              <i className="ri-upload-line mr-2"></i>
              Import Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
