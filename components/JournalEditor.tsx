'use client';

import { useState, useRef, useEffect } from 'react';
import { JournalEntry } from '../lib/storage';

interface JournalEditorProps {
  entries: JournalEntry[];
  onSave: (entry: JournalEntry) => void;
}

export default function JournalEditor({ entries, onSave }: JournalEditorProps) {
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const emojis = ['😊', '😢', '😠', '😰', '😴', '🤗', '🤔', '😎', '💪', '🌟', '🎉', '💔', '🤯', '😍', '🙄', '😴'];

  useEffect(() => {
    if (isEditing && (title || content)) {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      
      const timer = setTimeout(() => {
        handleAutoSave();
      }, 2000);
      
      setAutoSaveTimer(timer);
    }

    return () => {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
    };
  }, [title, content, tags, isEditing]);

  const handleAutoSave = () => {
    if (!title.trim() && !content.trim()) return;
    
    const entry: JournalEntry = {
      id: currentEntry?.id || Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      title: title || 'Untitled',
      content,
      tags,
      timestamp: Date.now(),
      version: (currentEntry?.version || 0) + 1
    };

    onSave(entry);
    setCurrentEntry(entry);
    
    // Show auto-save indicator
    const indicator = document.createElement('div');
    indicator.className = 'fixed top-4 left-4 bg-green-500 text-white px-4 py-2 rounded-lg text-sm z-50 animate-slide-up';
    indicator.textContent = 'Auto-saved ✓';
    document.body.appendChild(indicator);
    
    setTimeout(() => indicator.remove(), 2000);
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;
    
    const entry: JournalEntry = {
      id: currentEntry?.id || Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      title: title || 'Untitled',
      content,
      tags,
      timestamp: Date.now(),
      version: (currentEntry?.version || 0) + 1
    };

    onSave(entry);
    setCurrentEntry(entry);
    setIsEditing(false);
    
    // Show success notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
    notification.textContent = 'Journal entry saved! 📝';
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
  };

  const handleNewEntry = () => {
    setCurrentEntry(null);
    setTitle('');
    setContent('');
    setTags([]);
    setIsEditing(true);
  };

  const handleLoadEntry = (entry: JournalEntry) => {
    setCurrentEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setTags(entry.tags);
    setIsEditing(true);
  };

  const insertEmoji = (emoji: string) => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      const newContent = content.substring(0, start) + emoji + content.substring(end);
      setContent(newContent);
      
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(start + emoji.length, start + emoji.length);
          textareaRef.current.focus();
        }
      }, 0);
    }
    setShowEmojiPicker(false);
  };

  const formatText = (type: string) => {
    if (!textareaRef.current) return;
    
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selectedText = content.substring(start, end);
    
    let formattedText = '';
    
    switch (type) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'heading':
        formattedText = `## ${selectedText}`;
        break;
      case 'list':
        formattedText = `- ${selectedText}`;
        break;
    }
    
    const newContent = content.substring(0, start) + formattedText + content.substring(end);
    setContent(newContent);
    
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.setSelectionRange(start + formattedText.length, start + formattedText.length);
        textareaRef.current.focus();
      }
    }, 0);
  };

  const addTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Entry List */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Journal Entries</h3>
            <button
              onClick={handleNewEntry}
              className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <i className="ri-add-line text-lg"></i>
            </button>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {entries.length === 0 ? (
              <div className="text-center py-8">
                <i className="ri-book-open-line text-4xl text-gray-300 mb-4"></i>
                <p className="text-gray-500">No entries yet</p>
                <p className="text-sm text-gray-400">Start writing your first entry!</p>
              </div>
            ) : (
              entries
                .sort((a, b) => b.timestamp - a.timestamp)
                .map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => handleLoadEntry(entry)}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <h4 className="font-medium text-gray-800 truncate">{entry.title}</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {entry.content.substring(0, 100)}...
                    </p>
                    {entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {entry.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                            {tag}
                          </span>
                        ))}
                        {entry.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                            +{entry.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Toolbar */}
          <div className="border-b border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {currentEntry ? 'Edit Entry' : 'New Entry'}
                </h3>
                {isEditing && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs">
                    Editing
                  </span>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
                >
                  <i className="ri-emotion-line"></i>
                </button>
                <button
                  onClick={() => formatText('bold')}
                  className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
                >
                  <i className="ri-bold"></i>
                </button>
                <button
                  onClick={() => formatText('italic')}
                  className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
                >
                  <i className="ri-italic"></i>
                </button>
                <button
                  onClick={() => formatText('list')}
                  className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
                >
                  <i className="ri-list-unordered"></i>
                </button>
              </div>
            </div>

            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg animate-slide-up">
                <div className="grid grid-cols-8 gap-2">
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => insertEmoji(emoji)}
                      className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-200 rounded cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Title Input */}
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsEditing(true);
              }}
              placeholder="Entry title..."
              className="w-full text-xl font-semibold border-none outline-none bg-transparent text-gray-800 placeholder-gray-400"
            />
          </div>

          {/* Content Editor */}
          <div className="p-6">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setIsEditing(true);
              }}
              rows={12}
              className="w-full border-none outline-none resize-none text-gray-700 leading-relaxed text-base"
              placeholder="Start writing your thoughts..."
            />

            {/* Tags Section */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Tags</label>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {['reflection', 'gratitude', 'goals', 'memories', 'dreams', 'challenges'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-all whitespace-nowrap ${
                      tags.includes(tag)
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="w-4 h-4 flex items-center justify-center hover:text-blue-900 cursor-pointer"
                      >
                        <i className="ri-close-line text-xs"></i>
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
              <button
                onClick={handleSave}
                disabled={!title.trim() && !content.trim()}
                className={`px-6 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  title.trim() || content.trim()
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}