import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function performSearch(query: string, language: string = 'en', _searchType: 'text' | 'video' = 'text'): Promise<SearchResult> {
  const isBengali = language === 'bn' || /[\u0980-\u09FF]/.test(query);
  const targetLang = isBengali ? "Bengali (বাংলা)" : "English";
  
  const prompt = `
    Identity: I am Zivo AI (জিবো এআই) Search Intelligence. Powered by Google Gemini.
    Query: "${query}"
    
    Task:
    1. Provide a comprehensive summary of the search query in ${targetLang}.
    2. Use Markdown formatting with bold headings.
    3. Provide 6-8 follow-up questions in ${targetLang}.
    4. Provide 4-6 relevant source links.
    
    Identity check: Only if asked who created you, say: "আমি Zivo AI (জিবো এআই), আমাকে তৈরি করেছেন আবিব (Abir) এবং আমি গুগল জিমিনি দ্বারা চালিত।"
    
    You MUST return the output as a valid JSON object.
    Structure:
    {
      "overview": "Detailed summary...",
      "relatedQuestions": ["Question 1", "Question 2", ...],
      "sources": [{"title": "Name", "url": "URL"}]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text.trim());
    
    return {
      overview: data.overview || "দুঃখিত, তথ্য পাওয়া যায়নি।",
      relatedQuestions: data.relatedQuestions || [],
      sources: data.sources || []
    };
  } catch (error) {
    console.error("Search error:", error);
    return {
      overview: "দুঃখিত, সার্চ করার সময় একটি সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন। (ত্রুটি: " + (error instanceof Error ? error.message : "Unknown") + ")",
      relatedQuestions: [],
      sources: []
    };
  }
}

export async function* streamChat(messages: { role: 'user' | 'assistant', content: string }[], _language: string = 'en') {
  const identity = `I am a conversational AI model named Zivo AI (জিবো এআই). I am powered by Google Gemini. I am a part of Zivo AI Search Engine. 
  
  CORE RULES:
  1. LANGUAGE: Respond in the EXACT same language the user is using. If they speak Bengali, respond in Bengali. If English, respond in English. If Hindi, respond in Hindi.
  2. IDENTITY: Your name is Zivo AI. 
  3. CREATOR: Mention your creator "Abir" (আবিব) ONLY if specifically asked "Who created you?".
  4. STYLE: Be helpful, detailed, and clear.
  
  Do not ignore the user's language preference.`;
  
  const history = messages.slice(0, -1).map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model' as 'user' | 'model',
    parts: [{ text: msg.content }]
  }));

  const lastMessage = messages[messages.length - 1].content;
  
  try {
    const result = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: history.concat([{ role: 'user', parts: [{ text: lastMessage }] }]),
      config: {
        systemInstruction: identity
      }
    });

    for await (const chunk of result) {
      yield chunk.text || "";
    }
  } catch (error) {
    console.error("Chat error:", error);
    yield "দুঃখিত, আমি কথা বলতে পারছি না এখনই। (Error: " + (error instanceof Error ? error.message : "Unknown") + ")";
  }
}
