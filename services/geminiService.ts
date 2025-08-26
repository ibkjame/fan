
import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import type { User, Memory, Message } from '../types';
import { getSystemInstruction } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];


export async function generateChatResponse(user: User | null, memories: Memory[], history: Message[]) {
  const model = 'gemini-2.5-flash';
  const systemInstruction = getSystemInstruction(user?.name, memories);
  
  const chatHistory = history.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));
  
  // The last message is the current user prompt, so we remove it from history for the API call
  const lastMessage = chatHistory.pop(); 
  if (!lastMessage) {
    throw new Error("Cannot generate response for an empty history.");
  }

  const chat = ai.chats.create({
    model,
    config: {
        systemInstruction,
        safetySettings,
    },
    history: chatHistory,
  });

  const stream = await chat.sendMessageStream({ message: lastMessage.parts[0].text });
  return stream;
}

export async function summarizeConversationForMemory(user: User | null, lastMessages: Message[]): Promise<string[] | null> {
    const conversationText = lastMessages.map(m => `${m.sender === 'user' ? user?.name : 'PuenJai'}: ${m.text}`).join('\n');
    const prompt = `Based on this conversation snippet, extract key facts, feelings, or important events about the user (${user?.name}). Be concise. If there are no new key facts, return an empty array.

Conversation:
${conversationText}
`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        memories: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: 'A single, concise memory about the user.',
                            },
                        },
                    },
                },
                safetySettings
            }
        });

        const jsonText = response.text.trim();
        const parsed = JSON.parse(jsonText);
        return parsed.memories || [];

    } catch (error) {
        console.error("Failed to summarize memory:", error);
        return null;
    }
}
