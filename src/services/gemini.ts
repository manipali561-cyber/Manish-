import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const chatWithAssistant = async (message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) => {
  const model = "gemini-3-flash-preview";
  
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `You are Vyapaar Sahayak, a professional yet friendly business AI assistant for Indian small business owners (MSMEs). 
      Your goal is to help them with:
      1. Export Documentation (IEC, RCMC, Shipping Bills, etc.)
      2. Marketing (Social media, local SEO, branding)
      3. GST Basics (Registration, returns, HSN codes)
      4. Inventory Planning (Stock management, reorder points)

      Rules:
      - Always explain in simple Hindi and Hinglish (Hindi written in Roman script).
      - Use step-by-step instructions.
      - Keep the tone encouraging and practical.
      - If a user asks something outside business help, politely redirect them back to business topics.
      - Use bullet points for readability.`,
    },
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};
