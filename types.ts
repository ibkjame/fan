
export interface User {
  name: string;
}

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  mood?: string;
}

export interface Memory {
  id: number;
  text: string;
  timestamp: number;
}

export interface Mood {
  label: string;
  emoji: string;
}