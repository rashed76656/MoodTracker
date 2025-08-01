
'use client';

import { useState } from 'react';

interface MoodOption {
  emoji: string;
  name: string;
  color: string;
  description: string;
}

interface MoodSelectorProps {
  selectedMood: string;
  onMoodSelect: (mood: string) => void;
  intensity: number;
  onIntensityChange: (intensity: number) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

const MOODS: MoodOption[] = [
  { emoji: '😊', name: 'happy', color: '#fbbf24', description: 'Joyful' },
  { emoji: '😢', name: 'sad', color: '#60a5fa', description: 'Down' },
  { emoji: '😠', name: 'angry', color: '#f87171', description: 'Upset' },
  { emoji: '😰', name: 'anxious', color: '#a78bfa', description: 'Worried' },
  { emoji: '😴', name: 'tired', color: '#6b7280', description: 'Sleepy' },
  { emoji: '🤗', name: 'loved', color: '#f472b6', description: 'Loved' },
  { emoji: '🤔', name: 'thoughtful', color: '#34d399', description: 'Thinking' },
  { emoji: '😎', name: 'confident', color: '#fb923c', description: 'Confident' }
];

const COMMON_TAGS = [
  'work', 'family', 'friends', 'health', 'exercise', 'sleep', 'food', 'weather',
  'achievement', 'stress', 'relaxation', 'creativity', 'learning', 'social'
];

export default function MoodSelector({ 
  selectedMood, 
  onMoodSelect, 
  intensity, 
  onIntensityChange, 
  tags, 
  onTagsChange 
}: MoodSelectorProps) {
  const [showTagInput, setShowTagInput] = useState(false);
  const [newTag, setNewTag] = useState('');

  const handleTagToggle = (tag: string) => {
    if (tags.includes(tag)) {
      onTagsChange(tags.filter(t => t !== tag));
    } else {
      onTagsChange([...tags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      onTagsChange([...tags, newTag.trim()]);
      setNewTag('');
      setShowTagInput(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">How are you feeling?</h3>

      {/* Mood Selection */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {MOODS.map((mood) => (
          <button
            key={mood.name}
            onClick={() => onMoodSelect(mood.name)}
            className={`mood-card p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
              selectedMood === mood.name
                ? 'border-indigo-500 bg-indigo-50 scale-105 shadow-lg'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            }`}
            style={{
              backgroundColor: selectedMood === mood.name ? mood.color + '20' : undefined
            }}
          >
            <div className="text-4xl mb-2 animate-bounce">{mood.emoji}</div>
            <div className="text-sm font-medium text-gray-700 capitalize whitespace-nowrap">{mood.name}</div>
            <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">{mood.description}</div>
          </button>
        ))}
      </div>

      {/* Intensity Slider */}
      {selectedMood && (
        <div className="mb-6 animate-fade-in">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Intensity: {intensity}/10
          </label>
          <div className="relative">
            <input
              type="range"
              min="1"
              max="10"
              value={intensity}
              onChange={(e) => onIntensityChange(Number(e.target.value))}
              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${intensity * 10}%, #e5e7eb ${intensity * 10}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Mild</span>
              <span>Strong</span>
            </div>
          </div>
        </div>
      )}

      {/* Context Tags */}
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-gray-700">Context Tags</label>
          <button
            onClick={() => setShowTagInput(!showTagInput)}
            className="w-6 h-6 flex items-center justify-center text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <i className="ri-add-line text-lg"></i>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {COMMON_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagToggle(tag)}
              className={`px-3 py-1 rounded-full text-sm transition-all duration-200 whitespace-nowrap ${
                tags.includes(tag)
                  ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-300'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {showTagInput && (
          <div className="flex gap-2 animate-slide-up">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCustomTag()}
              placeholder="Add custom tag"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={handleAddCustomTag}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              Add
            </button>
          </div>
        )}

        {/* Selected Tags Display */}
        {tags.length > 0 && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-2">Selected tags:</div>
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs"
                >
                  {tag}
                  <button
                    onClick={() => handleTagToggle(tag)}
                    className="w-4 h-4 flex items-center justify-center hover:text-indigo-900 cursor-pointer"
                  >
                    <i className="ri-close-line text-xs"></i>
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
