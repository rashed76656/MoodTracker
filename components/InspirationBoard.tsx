'use client';

import { useState, useRef } from 'react';
import { InspirationCard } from '../lib/storage';

interface InspirationBoardProps {
  cards: InspirationCard[];
  onSave: (card: InspirationCard) => void;
}

export default function InspirationBoard({ cards, onSave }: InspirationBoardProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterTag, setFilterTag] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('masonry');
  
  // Create card state
  const [newCard, setNewCard] = useState<Partial<InspirationCard>>({
    type: 'text',
    title: '',
    content: '',
    tags: [],
    color: '#6366f1',
    pinned: false,
    favorited: false,
    archived: false
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];
  const cardTypes = [
    { id: 'text', name: 'Text', icon: 'ri-text' },
    { id: 'image', name: 'Image', icon: 'ri-image-line' },
    { id: 'link', name: 'Link', icon: 'ri-link' },
    { id: 'audio', name: 'Audio', icon: 'ri-music-line' },
    { id: 'video', name: 'Video', icon: 'ri-video-line' }
  ];

  const filteredCards = cards.filter(card => {
    const matchesSearch = !searchQuery || 
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTag = !filterTag || card.tags.includes(filterTag);
    
    return matchesSearch && matchesTag && !card.archived;
  });

  const allTags = [...new Set(cards.flatMap(card => card.tags))];

  const handleCreateCard = () => {
    if (!newCard.title?.trim()) return;

    const card: InspirationCard = {
      id: Date.now().toString(),
      type: newCard.type as any || 'text',
      title: newCard.title,
      content: newCard.content || '',
      tags: newCard.tags || [],
      color: newCard.color || '#6366f1',
      pinned: newCard.pinned || false,
      favorited: newCard.favorited || false,
      archived: false,
      timestamp: Date.now()
    };

    onSave(card);
    setNewCard({
      type: 'text',
      title: '',
      content: '',
      tags: [],
      color: '#6366f1',
      pinned: false,
      favorited: false,
      archived: false
    });
    setShowCreateModal(false);

    // Show success notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-yellow-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up';
    notification.textContent = 'Inspiration card created! ✨';
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewCard({
          ...newCard,
          content: e.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCardSelection = (cardId: string) => {
    if (selectedCards.includes(cardId)) {
      setSelectedCards(selectedCards.filter(id => id !== cardId));
    } else {
      setSelectedCards([...selectedCards, cardId]);
    }
  };

  const handleBatchAction = (action: string) => {
    selectedCards.forEach(cardId => {
      const card = cards.find(c => c.id === cardId);
      if (card) {
        const updatedCard = { ...card };
        
        switch (action) {
          case 'pin':
            updatedCard.pinned = !updatedCard.pinned;
            break;
          case 'favorite':
            updatedCard.favorited = !updatedCard.favorited;
            break;
          case 'archive':
            updatedCard.archived = true;
            break;
        }
        
        onSave(updatedCard);
      }
    });
    setSelectedCards([]);
  };

  const addTagToNewCard = (tag: string) => {
    if (!newCard.tags?.includes(tag)) {
      setNewCard({
        ...newCard,
        tags: [...(newCard.tags || []), tag]
      });
    }
  };

  const removeTagFromNewCard = (tag: string) => {
    setNewCard({
      ...newCard,
      tags: newCard.tags?.filter(t => t !== tag) || []
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Inspiration Board</h2>
            <p className="text-gray-600">Capture ideas, images, links and more</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'masonry' : 'grid')}
              className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
            >
              <i className={`${viewMode === 'grid' ? 'ri-layout-masonry-line' : 'ri-grid-line'} text-gray-600`}></i>
            </button>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-2 rounded-xl font-semibold hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 shadow-lg whitespace-nowrap"
            >
              <i className="ri-add-line mr-2"></i>
              Create Card
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cards..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm"
            />
          </div>
          
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm pr-8"
          >
            <option value="">All tags</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>

          {selectedCards.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{selectedCards.length} selected</span>
              <button
                onClick={() => handleBatchAction('pin')}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
              >
                <i className="ri-pushpin-line"></i>
              </button>
              <button
                onClick={() => handleBatchAction('favorite')}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
              >
                <i className="ri-heart-line"></i>
              </button>
              <button
                onClick={() => handleBatchAction('archive')}
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded cursor-pointer"
              >
                <i className="ri-archive-line"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      <div className={`${
        viewMode === 'masonry' 
          ? 'columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6' 
          : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
      }`}>
        {filteredCards.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <i className="ri-lightbulb-line text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No inspiration cards yet</h3>
            <p className="text-gray-500">Start capturing your ideas and inspiration!</p>
          </div>
        ) : (
          filteredCards
            .sort((a, b) => {
              if (a.pinned && !b.pinned) return -1;
              if (!a.pinned && b.pinned) return 1;
              return b.timestamp - a.timestamp;
            })
            .map((card) => (
              <div
                key={card.id}
                className={`bg-white rounded-xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 cursor-pointer break-inside-avoid mb-6 ${
                  selectedCards.includes(card.id) ? 'border-yellow-400' : 'border-gray-100'
                } ${card.pinned ? 'ring-2 ring-yellow-400' : ''}`}
                onClick={() => toggleCardSelection(card.id)}
                style={{ borderTopColor: card.color }}
              >
                {/* Card Header */}
                <div className="p-4 pb-2">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-800 flex-1 mr-2">{card.title}</h3>
                    <div className="flex items-center gap-1">
                      {card.pinned && (
                        <i className="ri-pushpin-fill text-yellow-500 text-sm"></i>
                      )}
                      {card.favorited && (
                        <i className="ri-heart-fill text-red-500 text-sm"></i>
                      )}
                      <i className={`${cardTypes.find(t => t.id === card.type)?.icon} text-gray-400 text-sm`}></i>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="px-4 pb-2">
                  {card.type === 'text' && (
                    <p className="text-gray-600 text-sm leading-relaxed">{card.content}</p>
                  )}
                  
                  {card.type === 'image' && card.content && (
                    <img 
                      src={card.content} 
                      alt={card.title}
                      className="w-full rounded-lg object-cover"
                      style={{ maxHeight: '200px' }}
                    />
                  )}
                  
                  {card.type === 'link' && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <i className="ri-external-link-line text-gray-400 mr-2"></i>
                      <span className="text-blue-600 text-sm hover:underline">{card.content}</span>
                    </div>
                  )}
                  
                  {(card.type === 'audio' || card.type === 'video') && (
                    <div className="p-3 bg-gray-50 rounded-lg text-center">
                      <i className={`${card.type === 'audio' ? 'ri-music-line' : 'ri-video-line'} text-3xl text-gray-400 mb-2`}></i>
                      <p className="text-sm text-gray-600">{card.type.charAt(0).toUpperCase() + card.type.slice(1)} content</p>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {card.tags.length > 0 && (
                  <div className="px-4 pb-4">
                    <div className="flex flex-wrap gap-1">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
                          style={{ backgroundColor: card.color + '20', color: card.color }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Card Footer */}
                <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                  <div className="text-xs text-gray-500">
                    {new Date(card.timestamp).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))
        )}
      </div>

      {/* Create Card Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800">Create Inspiration Card</h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>

              {/* Card Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Card Type</label>
                <div className="grid grid-cols-5 gap-2">
                  {cardTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setNewCard({ ...newCard, type: type.id as any })}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        newCard.type === type.id
                          ? 'border-yellow-500 bg-yellow-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <i className={`${type.icon} text-xl mb-1`}></i>
                      <div className="text-xs font-medium">{type.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={newCard.title || ''}
                  onChange={(e) => setNewCard({ ...newCard, title: e.target.value })}
                  placeholder="Enter card title..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              {/* Content */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                {newCard.type === 'text' && (
                  <textarea
                    value={newCard.content || ''}
                    onChange={(e) => setNewCard({ ...newCard, content: e.target.value })}
                    rows={4}
                    placeholder="Enter your content..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                )}
                
                {newCard.type === 'link' && (
                  <input
                    type="url"
                    value={newCard.content || ''}
                    onChange={(e) => setNewCard({ ...newCard, content: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                )}
                
                {(newCard.type === 'image' || newCard.type === 'audio' || newCard.type === 'video') && (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileUpload}
                      accept={newCard.type === 'image' ? 'image/*' : newCard.type === 'audio' ? 'audio/*' : 'video/*'}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-upload-line text-2xl text-gray-400 mb-2"></i>
                      <div className="text-sm text-gray-600">Click to upload {newCard.type}</div>
                    </button>
                  </div>
                )}
              </div>

              {/* Color Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setNewCard({ ...newCard, color })}
                      className={`w-8 h-8 rounded-full cursor-pointer ${
                        newCard.color === color ? 'ring-2 ring-gray-400' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {['inspiration', 'idea', 'quote', 'creative', 'motivation', 'reminder'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => addTagToNewCard(tag)}
                      className={`px-3 py-1 rounded-full text-sm transition-all whitespace-nowrap ${
                        newCard.tags?.includes(tag)
                          ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                
                {newCard.tags && newCard.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {newCard.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm"
                      >
                        {tag}
                        <button
                          onClick={() => removeTagFromNewCard(tag)}
                          className="w-4 h-4 flex items-center justify-center hover:text-yellow-900 cursor-pointer"
                        >
                          <i className="ri-close-line text-xs"></i>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateCard}
                  disabled={!newCard.title?.trim()}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    newCard.title?.trim()
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Create Card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}