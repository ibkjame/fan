/** @jsxImportSource react */

import React, { useState, useRef, useEffect } from 'react';
import type { Message, User, Memory, Mood } from '../types';
import { CHATBOT_NAME, MOODS } from '../constants';
import { BotIcon, SendIcon, MemoryIcon, UserIcon, MicIcon } from './Icons';

// Add SpeechRecognition types to the global window object to avoid TypeScript errors.
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

interface ChatScreenProps {
  user: User;
  messages: Message[];
  memories: Memory[];
  onSendMessage: (text: string, mood?: Mood) => void;
  isLoading: boolean;
  onViewMemories: () => void;
}

const ChatHeader: React.FC<{ onViewMemories: () => void, memoryCount: number }> = ({ onViewMemories, memoryCount }) => (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full">
                <BotIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-800">{CHATBOT_NAME}</h1>
        </div>
        <button onClick={onViewMemories} className="relative p-2 text-gray-500 hover:text-purple-600 transition-colors">
            <MemoryIcon className="w-6 h-6" />
            {memoryCount > 0 && (
                 <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-purple-600 text-white text-xs font-bold ring-2 ring-white">
                    {memoryCount}
                </span>
            )}
        </button>
    </div>
);

const MessageBubble: React.FC<{ message: Message }> = ({ message }) => {
    const isBot = message.sender === 'bot';
    const isTypingPlaceholder = isBot && message.text === '';

    return (
        <div className={`flex items-end gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
            {isBot && <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0"><BotIcon className="w-5 h-5 text-gray-500"/></div>}
            <div className={`px-4 py-2 rounded-2xl max-w-xs md:max-w-md break-words ${isBot ? 'bg-gray-200 text-gray-800 rounded-bl-none' : 'bg-purple-600 text-white rounded-br-none'}`}>
                {isTypingPlaceholder ? (
                     <div className="flex items-center space-x-1">
                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                    </div>
                ) : (
                    message.text
                )}
                {message.mood && <span className="inline-block text-xl ml-2 animate-pop-in">{message.mood}</span>}
            </div>
             {!isBot && <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0"><UserIcon className="w-5 h-5 text-white"/></div>}
        </div>
    );
};

const MoodTracker: React.FC<{ onMoodSelect: (mood: Mood) => void }> = ({ onMoodSelect }) => (
    <div className="px-4 pb-2">
        <p className="text-sm text-gray-500 mb-2 text-center">วันนี้รู้สึกยังไง?</p>
        <div className="flex justify-around bg-gray-100 p-2 rounded-full">
            {MOODS.map(mood => (
                <button key={mood.label} onClick={() => onMoodSelect(mood)} className="text-2xl hover:scale-125 transition-transform">
                    {mood.emoji}
                </button>
            ))}
        </div>
    </div>
);

const MessageInput: React.FC<{ onSendMessage: (text: string) => void; isLoading: boolean }> = ({ onSendMessage, isLoading }) => {
    const [text, setText] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef<any>(null);
    const [isSpeechSupported, setIsSpeechSupported] = useState(false);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            setIsSpeechSupported(true);
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'th-TH';

            recognition.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setText(prev => (prev ? `${prev} ${transcript}` : transcript));
            };
            recognition.onend = () => setIsRecording(false);
            recognition.onerror = (event: any) => {
                console.error("Speech recognition error:", event.error);
                setIsRecording(false);
            };
            recognitionRef.current = recognition;
        }
    }, []);

    const handleMicClick = () => {
        if (isRecording || !recognitionRef.current) return;
        try {
            recognitionRef.current.start();
            setIsRecording(true);
        } catch (e) {
            console.error("Could not start recognition:", e);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim() && !isLoading) {
            onSendMessage(text.trim());
            setText('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-center p-4 border-t border-gray-200 bg-white">
            <input
                type="text"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="พิมพ์ข้อความ..."
                className="flex-grow px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-400 focus:outline-none"
                disabled={isLoading}
            />
            {isSpeechSupported && (
                 <button type="button" onClick={handleMicClick} disabled={isLoading} className="ml-2 p-3 text-gray-500 hover:text-purple-600 transition-colors flex-shrink-0">
                    <MicIcon className={`w-5 h-5 ${isRecording ? 'text-red-500 animate-pulse' : ''}`} />
                </button>
            )}
            <button type="submit" disabled={isLoading || !text.trim()} className="p-3 bg-purple-600 text-white rounded-full disabled:bg-gray-300 hover:bg-purple-700 transition-colors flex-shrink-0">
                <SendIcon className="w-5 h-5" />
            </button>
        </form>
    );
};

const ChatScreen: React.FC<ChatScreenProps> = ({ user, messages, memories, onSendMessage, isLoading, onViewMemories }) => {
  const [showMoodTracker, setShowMoodTracker] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleMoodSelect = (mood: Mood) => {
    onSendMessage('', mood);
    setShowMoodTracker(false);
  };
  
  return (
    <div className="flex flex-col h-full bg-gray-50">
      <ChatHeader onViewMemories={onViewMemories} memoryCount={memories.length} />
      
      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {showMoodTracker && <MoodTracker onMoodSelect={handleMoodSelect} />}

      <MessageInput onSendMessage={onSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default ChatScreen;