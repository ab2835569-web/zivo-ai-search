export type ViewState = 'home' | 'search' | 'chat';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface SearchResult {
  overview: string;
  relatedQuestions: string[];
  sources: { title: string; url: string }[];
  videos?: { title: string; url: string; thumbnail: string }[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastUpdated: Date;
}

export type AppLanguage = {
  code: string;
  name: string;
  native: string;
};
