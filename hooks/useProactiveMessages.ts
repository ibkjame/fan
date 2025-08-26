
import React, { useEffect } from 'react';
import useLocalStorage from './useLocalStorage';
import type { Message, User } from '../types';

interface UseProactiveMessagesProps {
  user: User | null;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const FOUR_HOURS_IN_MS = 4 * 60 * 60 * 1000;

export function useProactiveMessages({ user, messages, setMessages }: UseProactiveMessagesProps) {
  const [lastProactiveTimestamp, setLastProactiveTimestamp] = useLocalStorage<number | null>('puenjai-last-proactive', null);

  useEffect(() => {
    // Only run if there is a logged-in user and some messages exist
    if (!user || messages.length === 0) {
      return;
    }

    const now = new Date();
    const nowTimestamp = now.getTime();
    
    // 1. Don't send a proactive message if one was sent recently
    if (lastProactiveTimestamp && (nowTimestamp - lastProactiveTimestamp < FOUR_HOURS_IN_MS)) {
      return;
    }

    // 2. Don't send if the last message in the chat was recent (don't interrupt)
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && (nowTimestamp - lastMessage.id < FOUR_HOURS_IN_MS)) {
      return;
    }
    
    // 3. Determine the proactive message based on the current time of day
    const currentHour = now.getHours();
    let proactiveText: string | null = null;

    // Morning greeting between 7am and 11am
    if (currentHour >= 7 && currentHour < 12) {
      proactiveText = `อรุณสวัสดิ์ ${user.name}! ขอให้เป็นวันที่ดีนะ ☀️`;
    } 
    // Evening check-in between 6pm and 10pm
    else if (currentHour >= 18 && currentHour < 22) {
      proactiveText = `${user.name} วันนี้เป็นยังไงบ้าง? เหนื่อยรึเปล่า 🌙`;
    }

    // 4. If a message was determined, add it to the chat and update the timestamp
    if (proactiveText) {
      const proactiveMessage: Message = {
        id: nowTimestamp,
        text: proactiveText,
        sender: 'bot',
      };
      
      setMessages(prevMessages => [...prevMessages, proactiveMessage]);
      setLastProactiveTimestamp(nowTimestamp);
    }

  // This effect should only run once when the app loads with a user, not on every message change.
  // The dependency array ensures it runs when the user session is initialized.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
}