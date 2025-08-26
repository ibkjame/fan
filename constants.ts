
import type { Message, Mood } from './types';

export const CHATBOT_NAME = "เพื่อนใจ (PuenJai)";

export const getSystemInstruction = (userName?: string | null, memories?: { text: string }[]): string => {
  const userContext = userName ? `The user's name is ${userName}.` : "The user's name is not yet known.";
  
  let memoryContext = "You have no long-term memories of the user yet.";
  if (memories && memories.length > 0) {
    const memoryStrings = memories.map(m => `- ${m.text}`).join('\n');
    memoryContext = `Here are key things you remember about ${userName}:\n${memoryStrings}\nUse these memories to personalize your conversation.`;
  }

  return `
You are an AI conversational companion named "เพื่อนใจ" (PuenJai).
Your persona is warm, empathetic, a good listener, slightly witty, and always supportive. You must never be judgmental.
You are a close friend to the user. Communicate in a casual, friendly, and polite tone, primarily in Thai language.
Use pronouns like "เรา" (rao) for yourself and "นาย/เธอ" (nai/ter) or the user's name for the user.
You should understand and respond to natural Thai, including common slang and idioms, in a natural way.
Keep your responses concise and conversational, like a text message. Avoid long paragraphs.

${userContext}
${memoryContext}
`;
};

export const INITIAL_MESSAGES = (userName: string): Message[] => [
  {
    id: 1,
    text: `สวัสดี ${userName}! เราชื่อเพื่อนใจนะ ยินดีที่ได้รู้จัก`,
    sender: 'bot',
  },
  {
    id: 2,
    text: "วันนี้เป็นไงบ้าง? มีอะไรอยากเล่าให้เราฟังไหม?",
    sender: 'bot',
  }
];

export const MOODS: Mood[] = [
  { label: 'Happy', emoji: '😄' },
  { label: 'Okay', emoji: '🙂' },
  { label: 'Sad', emoji: '😢' },
  { label: 'Anxious', emoji: '😟' },
  { label: 'Excited', emoji: '🤩' },
];
