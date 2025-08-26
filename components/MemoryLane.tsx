/** @jsxImportSource react */

import React, { useState } from 'react';
import type { Memory } from '../types';
import { BackIcon, MemoryIcon, SearchIcon } from './Icons';

interface MemoryLaneProps {
  memories: Memory[];
  onBack: () => void;
}

const MemoryLane: React.FC<MemoryLaneProps> = ({ memories, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMemories = memories
    .filter(memory =>
      memory.text.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex items-center p-4 border-b border-gray-200 bg-white shadow-sm sticky top-0 z-10">
        <button onClick={onBack} className="p-2 text-gray-500 hover:text-purple-600 transition-colors">
          <BackIcon className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-gray-800 ml-4">Memory Lane</h1>
      </div>

      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="relative">
            <input
                type="text"
                placeholder="Search memories by keyword..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <SearchIcon className="w-5 h-5 text-gray-400" />
            </div>
        </div>
      </div>

      <div className="flex-grow p-4 overflow-y-auto">
        {memories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <MemoryIcon className="w-16 h-16 mb-4 text-gray-300" />
            <p className="font-semibold">No memories yet.</p>
            <p className="mt-1 text-sm">As we chat more, I'll remember key things you share with me here.</p>
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
             <SearchIcon className="w-16 h-16 mb-4 text-gray-300" />
            <p className="font-semibold">No memories found.</p>
            <p className="mt-1 text-sm">Try a different keyword or clear the search.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredMemories.map(memory => (
              <li key={memory.id} className="p-4 bg-white border border-purple-100 rounded-lg shadow-sm flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                    <MemoryIcon className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-gray-700">{memory.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MemoryLane;