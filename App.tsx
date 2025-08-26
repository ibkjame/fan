/** @jsxImportSource react */

import React, { useState, useEffect, useCallback } from 'react';
import type { Message, User, Memory, Mood } from './types';
import { generateChatResponse, summarizeConversationForMemory } from './services/geminiService';
import useLocalStorage from './hooks/useLocalStorage';
import { useProactiveMessages } from './hooks/useProactiveMessages';
import LoginScreen from './components/LoginScreen';
import ChatScreen from './components/ChatScreen';
import MemoryLane from './components/MemoryLane';
import { INITIAL_MESSAGES } from './constants';

type View = 'login' | 'chat' | 'memory';

export default function App(): React.ReactNode {
  const [user, setUser] = useLocalStorage<User | null>('puenjai-user', null);
  const [messages, setMessages] = useLocalStorage<Message[]>('puenjai-messages', []);
  const [memories, setMemories] = useLocalStorage<Memory[]>('puenjai-memories', []);
  const [currentView, setCurrentView] = useState<View>('login');
  const [isLoading, setIsLoading] = useState(false);

  // Proactive messaging hook
  useProactiveMessages({ user, messages, setMessages });

  useEffect(() => {
    if (user) {
      setCurrentView('chat');
      if (messages.length === 0) {
        setMessages(INITIAL_MESSAGES(user.name));
      }
    } else {
      setCurrentView('login');
    }
  }, [user, messages.length, setMessages]);

  const handleLogin = (name: string) => {
    const newUser = { name };
    setUser(newUser);
    setMessages(INITIAL_MESSAGES(name));
    setMemories([]);
    setCurrentView('chat');
  };

  const handleSendMessage = useCallback(async (text: string, mood?: Mood) => {
    if (!text && !mood) return;

    const userMessage: Message = {
      id: Date.now(),
      text: mood ? `I'm feeling ${mood.label} today. ${text}` : text,
      sender: 'user',
      mood: mood?.emoji
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const stream = await generateChatResponse(user, memories, updatedMessages);
      
      let botMessage: Message = {
        id: Date.now() + 1,
        text: '',
        sender: 'bot',
      };
      
      setMessages(prev => [...prev, botMessage]);

      for await (const chunk of stream) {
        botMessage.text += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.id === botMessage.id) {
            lastMessage.text = botMessage.text;
          }
          return newMessages;
        });
      }

      // After a successful exchange, try to update memories
      if (updatedMessages.length > 5 && updatedMessages.length % 5 === 0) {
          const newMemories = await summarizeConversationForMemory(user, updatedMessages.slice(-5));
          if (newMemories && newMemories.length > 0) {
              setMemories(prev => [...prev, ...newMemories.map(m => ({ id: Date.now() + Math.random(), text: m, timestamp: Date.now() }))]);
          }
      }

    } catch (error) {
      console.error("Failed to get response from Gemini:", error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        text: "Sorry, I'm having a little trouble connecting right now. Please try again later.",
        sender: 'bot',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [user, messages, memories, setMessages, setMemories]);

  const renderContent = (): React.ReactNode => {
    switch (currentView) {
      case 'login':
        return <LoginScreen onLogin={handleLogin} />;
      case 'chat':
        return (
          <ChatScreen
            user={user!}
            messages={messages}
            memories={memories}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onViewMemories={() => setCurrentView('memory')}
          />
        );
      case 'memory':
        return <MemoryLane memories={memories} onBack={() => setCurrentView('chat')} />;
      default:
        return <LoginScreen onLogin={handleLogin} />;
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-100 to-purple-100">
      <div className="w-full max-w-md h-full sm:h-[90vh] sm:max-h-[800px] bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
}