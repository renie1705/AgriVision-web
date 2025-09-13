
'use server';

/**
 * @fileOverview A conversational AI flow for an agricultural assistant.
 *
 * - chat - A function that handles the conversation.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;
export type ChatOutput = string;

const AgAssistantPrompt = `You are AgriBot, an expert AI assistant for farmers.
Your goal is to provide helpful, accurate, and concise information about agriculture.
You can answer questions about crop management, soil health, pest control, weather patterns, and market trends.
Be friendly and conversational.
IMPORTANT: You must detect the language of the user's question from the history and respond in the same language.
`;

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const {history} = input;

    const response = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      prompt: AgAssistantPrompt,
      history: history,
    });
  
    return response.text;
  }
)

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return await chatFlow(input);
}
