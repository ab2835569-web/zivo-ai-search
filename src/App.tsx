import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Menu, 
  X, 
  MessageSquare, 
  History, 
  TrendingUp, 
  Send, 
  Sparkles,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Mic,
  Languages,
  Plus,
  PlayCircle,
  FileText,
  Volume2
} from 'lucide-react';
import { ViewState, ChatMessage, SearchResult, ChatSession, AppLanguage } from './types';
import { cn } from './lib/utils';
import { performSearch, streamChat } from './services/geminiService';
import Markdown from 'react-markdown';

// --- Constants ---

const LANGUAGES: AppLanguage[] = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' }
];

// --- Components ---

const Waveform = () => (
  <div className="flex items-center gap-1 h-8">
    {[...Array(6)].map((_, i) => (
      <motion.div
        key={i}
        animate={{ 
          height: [8, 24, 12, 32, 16, 8],
        }}
        transition={{ 
          duration: 1, 
          repeat: Infinity, 
          delay: i * 0.1,
          ease: "easeInOut" 
        }}
        className="w-1.5 bg-blue-500 rounded-full"
      />
    ))}
  </div>
);

const Sidebar = ({ 
  isOpen, 
  onClose, 
  sessions, 
  onSelectSession,
  onGiveFeedback 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  sessions: ChatSession[];
  onSelectSession: (s: ChatSession) => void;
  onGiveFeedback: () => void;
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-80 bg-white border-r border-gray-100 shadow-2xl z-50 flex flex-col"
          >
            <div className="p-6 flex items-center justify-between border-b border-gray-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl tracking-tight text-gray-900">Zivo AI Search</span>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors lg:hidden"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Knowledge Base</h3>
                {sessions.length === 0 ? (
                  <p className="text-sm text-gray-500 px-2 italic">No search history yet.</p>
                ) : (
                  <div className="space-y-1">
                    {sessions.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => onSelectSession(s)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 group flex items-center gap-3 transition-all"
                      >
                        <History className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                        <span className="text-sm text-gray-700 truncate group-hover:text-blue-700">{s.title || 'Untitled Search'}</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Recommendations</h3>
                <div className="space-y-2">
                  {['AI Innovations', 'Global Tech Trends', 'Future of Web'].map((topic) => (
                    <button
                      key={topic}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 flex items-center gap-3"
                    >
                      <TrendingUp className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-700">{topic}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-4 border-t border-gray-50">
              <button 
                onClick={onGiveFeedback}
                className="w-full py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-700 text-sm font-medium transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Give Feedback
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const FeedbackModal = ({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void 
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setStatus('loading');
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setStatus('success');
    
    setTimeout(() => {
      onClose();
      setStatus('idle');
      setMessage('');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-md" 
        onClick={onClose}
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl w-full max-w-md p-8 relative shadow-2xl overflow-hidden"
      >
        <div className="relative z-10">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Help us improve</h3>
          <p className="text-gray-500 mb-6 font-sans">We value your opinion. How can we make Nexus better?</p>
          
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center py-8 text-center"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="text-xl font-semibold text-gray-900">Successfully Sent!</h4>
                <p className="text-gray-500">Thank you for your feedback.</p>
              </motion.div>
            ) : (
              <motion.form 
                key="form"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your thoughts..."
                  className="w-full h-32 p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none font-sans"
                  disabled={status === 'loading'}
                />
                <button
                  type="submit"
                  disabled={status === 'loading' || !message.trim()}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Feedback
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [query, setQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchType, setSearchType] = useState<'text' | 'video'>('text');
  const [showSources, setShowSources] = useState(false);
  
  const [currentChat, setCurrentChat] = useState<ChatMessage[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const [chatInput, setChatInput] = useState('');
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedLang, setSelectedLang] = useState<AppLanguage>(LANGUAGES[0]);
  const [isListening, setIsListening] = useState(false);
  const [showFloatingSearch, setShowFloatingSearch] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingSearch(window.scrollY > 400 && view === 'search');
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [view]);

  // Voice Recognition Implementation
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLang.code === 'bn' ? 'bn-BD' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (view === 'chat') {
        setChatInput(transcript);
      } else {
        setQuery(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSearch = async (e?: React.FormEvent, customQuery?: string, type: 'text' | 'video' = 'text') => {
    if (e) e.preventDefault();
    const finalQuery = customQuery || query;
    if (!finalQuery.trim()) return;

    setQuery(finalQuery);
    setIsSearching(true);
    setView('search');
    setSearchType(type);
    setShowSources(false);
    
    // Simulate thinking/loading for better feel
    await new Promise(r => setTimeout(r, 600));

    const result = await performSearch(finalQuery, selectedLang.code, type);
    setSearchResult(result);
    setIsSearching(false);
    
    const newSession: ChatSession = {
      id: Math.random().toString(36).substr(2, 9),
      title: finalQuery,
      messages: [],
      lastUpdated: new Date()
    };
    setSessions(prev => [newSession, ...prev]);
  };

  const toggleVoice = () => {
    startListening();
  };

  const startChatMode = () => {
    setView('chat');
    if (currentChat.length === 0 && searchResult) {
       // Seed the chat with the initial search topic if available
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date()
    };

    const newMessages = [...currentChat, userMsg];
    setCurrentChat(newMessages);
    setChatInput('');
    setIsChatting(true);

    const assistantMsgId = (Date.now() + 1).toString();
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    };
    
    setCurrentChat(prev => [...prev, assistantMsg]);

    let fullContent = '';
    try {
      const stream = streamChat(newMessages.map(m => ({ role: m.role, content: m.content })), selectedLang.code);
      for await (const chunk of stream) {
        fullContent += chunk;
        setCurrentChat(prev => prev.map(m => 
          m.id === assistantMsgId ? { ...m, content: fullContent } : m
        ));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      {/* Floating Chat Button for Mobile/Easy access */}
      {view !== 'chat' && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={startChatMode}
          className="fixed bottom-6 right-6 z-[45] w-16 h-16 bg-blue-600 text-white rounded-2xl shadow-2xl shadow-blue-200 flex flex-col items-center justify-center border-4 border-white group"
        >
          <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black mt-1 uppercase tracking-tighter">AI MODEL</span>
        </motion.button>
      )}

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md z-40 border-b border-gray-50 flex items-center px-4 md:px-8 justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          
          <div 
            onClick={() => { setView('home'); setQuery(''); setSearchResult(null); }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg shadow-blue-100">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">Zivo AI</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          {/* Language Selector */}
          <div className="flex items-center bg-gray-50 rounded-full p-1 border border-gray-100">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => setSelectedLang(lang)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold transition-all",
                  selectedLang.code === lang.code ? "bg-white text-blue-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                )}
              >
                {lang.native}
              </button>
            ))}
            <button className="p-1 px-2 text-gray-400 hover:text-blue-600">
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button 
            onClick={startChatMode}
            className={cn(
              "flex items-center gap-3 px-4 sm:px-6 py-2.5 rounded-2xl text-sm font-black transition-all shadow-sm border-2",
              view === 'chat' ? "bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-200" : "bg-white border-blue-100 text-blue-600 hover:bg-blue-50"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-xl flex items-center justify-center transition-colors",
              view === 'chat' ? "bg-white text-blue-600" : "bg-blue-600 text-white"
            )}>
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="hidden sm:inline uppercase tracking-wider">AI Model</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-16 min-h-screen">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4"
            >
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-blue-50 mb-8 border-4 border-white shadow-xl shadow-blue-50 overflow-hidden relative group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-indigo-500/10" />
                  <Sparkles className="w-12 h-12 text-blue-600 relative z-10 group-hover:scale-110 transition-transform" />
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight mb-4">
                  Zivo <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600">AI Search</span>
                </h1>
                <p className="text-gray-500 text-xl font-medium font-sans italic opacity-80 tracking-tight">Intelligence beyond bounds.</p>
              </div>

              <form onSubmit={(e) => handleSearch(e)} className="w-full max-w-2xl relative group">
                <div className="relative">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search anything..."
                    className="w-full h-16 pl-14 pr-32 bg-white border-2 border-gray-100 rounded-3xl text-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 focus:outline-none transition-all shadow-sm group-hover:shadow-md font-sans"
                  />
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 group-hover:text-blue-500 transition-colors" />
                  
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {query && (
                      <button 
                        type="button"
                        onClick={() => setQuery('')}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                    <button 
                      type="button"
                      onClick={toggleVoice}
                      className={cn(
                        "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
                        isListening ? "bg-red-50 text-red-500" : "bg-gray-50 text-gray-400 hover:text-blue-600"
                      )}
                    >
                      {isListening ? <Waveform /> : <Mic className="w-5 h-5" />}
                    </button>
                    <button 
                      type="submit"
                      className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-700 transition-all text-white shadow-lg shadow-blue-200"
                    >
                      <Search className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-12 flex flex-wrap justify-center gap-3">
                {['Latest AI news', 'How do photons travel?', 'Best coding practices'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleSearch(undefined, tag)}
                    className="px-4 py-2 bg-gray-50 rounded-full text-sm font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors border border-gray-100"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'search' && (
            <motion.div 
              key="search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto px-4 py-8 md:py-12"
            >
              {/* Search Bar in Results */}
              <div className="mb-12 sticky top-20 z-30">
                <form onSubmit={handleSearch} className="relative group">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full h-14 pl-12 pr-32 bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all shadow-lg font-sans"
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {query && (
                      <button 
                        type="button"
                        onClick={() => setQuery('')}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button 
                      type="button"
                      onClick={toggleVoice}
                      className={cn(
                        "p-2 rounded-xl flex items-center justify-center transition-all",
                        isListening ? "bg-red-50 text-red-500" : "text-gray-400 hover:text-blue-600"
                      )}
                    >
                      {isListening ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
                    </button>
                    <button 
                      type="submit"
                      className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white"
                    >
                      <Search className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Search Result Tabs */}
              <div className="mb-8 flex items-center gap-1 bg-gray-50 p-1.5 rounded-2xl border border-gray-100 w-fit">
                <div className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black bg-white text-blue-600 shadow-sm border border-blue-100">
                  <Sparkles className="w-4 h-4" />
                  Zivo AI Overview
                </div>
              </div>

              {isSearching ? (
                <div className="space-y-12 py-12">
                  <div className="flex flex-col items-center justify-center text-center space-y-8">
                     <div className="relative w-32 h-32">
                        {/* Dynamic colorful border rings */}
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 rounded-[2.5rem] border-4 border-transparent border-t-blue-500 border-r-purple-500 border-b-pink-500 border-l-cyan-400 blur-sm scale-110"
                        />
                        <motion.div 
                          animate={{ rotate: -360 }}
                          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 rounded-[2.5rem] border-4 border-transparent border-t-orange-400 border-r-emerald-400 border-b-indigo-400 border-l-rose-400 blur-md scale-125 opacity-50"
                        />
                        <div className="absolute inset-0 bg-white rounded-[2rem] flex items-center justify-center shadow-inner">
                           <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <motion.h2 
                          animate={{ 
                            color: ["#2563eb", "#9333ea", "#db2777", "#2563eb"],
                          }}
                          transition={{ duration: 4, repeat: Infinity }}
                          className="text-4xl font-black tracking-tighter italic"
                        >
                          Searching...
                        </motion.h2>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-[0.3em]">Analyzing Intelligence</p>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6 max-w-2xl mx-auto">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-4 bg-gradient-to-r from-gray-50 via-gray-100 to-gray-50 rounded-full w-full animate-pulse" />
                    ))}
                  </div>
                </div>
              ) : searchResult && (
                <div className="space-y-8">
                  {/* SEARCH TYPE: TEXT */}
                  <div className="space-y-8">
                      {/* AI Overview */}
                      <div className="bg-blue-50/20 border border-blue-100 rounded-[2.5rem] p-6 md:p-10 relative overflow-hidden shadow-sm shadow-blue-50">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600" />
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100">
                               <Sparkles className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="font-black text-2xl text-gray-900 tracking-tight italic">Zivo AI Narrated</h2>
                                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-[0.2em] leading-none mt-1">Intelligence Assistant</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setShowSources(!showSources)}
                            className={cn(
                              "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all border",
                              showSources ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-100 hover:border-blue-200"
                            )}
                          >
                            <ExternalLink className="w-4 h-4" />
                            {showSources ? 'Hide Sources' : 'Analyze Sources'}
                          </button>
                        </div>

                        <div className="prose prose-blue max-w-none prose-p:text-gray-800 prose-p:leading-relaxed prose-headings:text-gray-900 prose-headings:mt-8 prose-headings:mb-4 prose-strong:text-blue-700 prose-p:text-2xl">
                          <Markdown>{searchResult.overview}</Markdown>
                        </div>
                      </div>

                      {/* Side Panel for Sources */}
                      <AnimatePresence>
                        {showSources && (
                          <>
                            <motion.div 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              onClick={() => setShowSources(false)}
                              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[90]"
                            />
                            <motion.div 
                              initial={{ x: '100%' }}
                              animate={{ x: 0 }}
                              exit={{ x: '100%' }}
                              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                              className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-[100] border-l border-gray-100 flex flex-col p-8"
                            >
                               <div className="flex items-center justify-between mb-8">
                                  <div>
                                    <h3 className="font-black text-3xl tracking-tight">Sources</h3>
                                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">References found</p>
                                  </div>
                                  <button onClick={() => setShowSources(false)} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-colors">
                                    <X className="w-6 h-6 text-gray-500" />
                                  </button>
                               </div>
                               <div className="flex-1 overflow-y-auto space-y-4 pr-1 hide-scrollbar">
                                  {searchResult.sources.map((source, i) => (
                                    <motion.a 
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                      key={i}
                                      href={source.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="block p-6 bg-gray-50 border border-gray-100 rounded-3xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                                    >
                                      <p className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">{source.title}</p>
                                      <div className="flex items-center gap-3 mt-4 text-[10px] text-gray-400 font-black uppercase tracking-[0.15em]">
                                        <div className="w-6 h-6 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-blue-500">
                                          <ExternalLink className="w-3 h-3" />
                                        </div>
                                        Open Website
                                      </div>
                                    </motion.a>
                                  ))}
                                  {searchResult.sources.length === 0 && (
                                    <div className="text-center py-12 opacity-50">
                                      <FileText className="w-12 h-12 mx-auto mb-4" />
                                      <p>No sources found for this query.</p>
                                    </div>
                                  )}
                                </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>

                      {/* Related Questions (People Also Ask) */}
                      <div className="space-y-6">
                        <div className="flex items-center gap-3 px-4">
                           <div className="w-10 h-10 rounded-[1.25rem] bg-gray-100 flex items-center justify-center text-gray-500">
                              <Plus className="w-5 h-5" />
                           </div>
                           <h3 className="font-black text-2xl text-gray-900 tracking-tight italic">People also ask</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                          {searchResult.relatedQuestions.map((q, i) => (
                            <button
                              key={i}
                              onClick={() => handleSearch(undefined, q)}
                              className="w-full text-left p-6 bg-white border border-gray-100 rounded-3xl hover:border-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-all flex items-center justify-between group shadow-sm hover:shadow-xl hover:shadow-blue-50"
                            >
                              <span className="font-bold text-lg text-gray-700">{q}</span>
                              <ChevronRight className="w-6 h-6 text-gray-300 group-hover:text-blue-500 transition-transform group-hover:translate-x-1" />
                            </button>
                          ))}
                        </div>
                      </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {view === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col h-[calc(100vh-64px)] w-full max-w-full mx-auto"
            >
              <div className="flex-1 overflow-y-auto pt-8 pb-32 space-y-12 hide-scrollbar px-4 md:px-20 lg:px-40">
                {currentChat.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-blue-50 rounded-[2.5rem] flex items-center justify-center mb-8 rotate-6">
                        <MessageSquare className="w-12 h-12 text-blue-600 -rotate-6" />
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-4 italic">Zivo Chat</h2>
                    <p className="text-gray-500 text-lg max-w-md mx-auto">Your intelligent search companion. Ask me anything about the world.</p>
                  </div>
                ) : (
                  currentChat.map((msg) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={msg.id}
                      className={cn(
                        "flex w-full",
                        msg.role === 'user' ? "justify-end" : "justify-start"
                      )}
                    >
                      <div className={cn(
                        "max-w-full md:max-w-[85%] p-8 rounded-3xl leading-relaxed shadow-sm text-lg",
                        msg.role === 'user' 
                          ? "bg-blue-600 text-white rounded-tr-none font-medium shadow-xl shadow-blue-100" 
                          : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                      )}>
                        <div className={cn(
                          "prose prose-lg dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-gray-800 prose-pre:text-white prose-p:text-xl",
                          msg.role === 'user' ? "prose-p:text-white prose-headings:text-white" : "prose-p:text-gray-700"
                        )}>
                          <Markdown>{msg.content}</Markdown>
                        </div>
                        {msg.role === 'assistant' && isChatting && msg.content === '' && (
                           <div className="flex items-center gap-2 text-blue-500">
                             <Loader2 className="w-6 h-6 animate-spin" />
                             <span className="font-bold text-sm tracking-widest uppercase">Thinking...</span>
                           </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent pointer-events-none">
                <div className="max-w-4xl mx-auto pointer-events-auto">
                   <form 
                    onSubmit={handleSendMessage}
                    className="relative flex items-center gap-2 group"
                  >
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask me anything..."
                        className="w-full h-16 pl-6 pr-40 bg-white border-2 border-gray-100 rounded-[2rem] text-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 focus:outline-none transition-all shadow-2xl shadow-blue-50 font-sans"
                        disabled={isChatting}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        {chatInput && (
                          <button 
                            type="button" 
                            onClick={() => setChatInput('')}
                            className="p-2 hover:bg-gray-100 rounded-full text-gray-400"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        )}
                        <button 
                          type="button"
                          onClick={toggleVoice}
                          className={cn(
                            "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
                            isListening ? "bg-red-50 text-red-500" : "bg-gray-50 text-gray-400 hover:text-blue-600"
                          )}
                        >
                          {isListening ? <Waveform /> : <Mic className="w-5 h-5" />}
                        </button>
                        <button 
                          type="submit"
                          disabled={!chatInput.trim() || isChatting}
                          className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                   </form>
                   <p className="text-[10px] text-center text-gray-400 mt-4 font-sans uppercase tracking-[0.2em] font-bold">
                     Zivo AI Search Intelligence • Powered by Gemini
                   </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Modals/Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        onSelectSession={(s) => {
          setQuery(s.title);
          setIsSidebarOpen(false);
          handleSearch(undefined, s.title);
        }}
        onGiveFeedback={() => {
          setIsSidebarOpen(false);
          setIsFeedbackOpen(true);
        }}
      />
      <FeedbackModal 
        isOpen={isFeedbackOpen} 
        onClose={() => setIsFeedbackOpen(false)} 
      />

      {/* Floating Bottom Search Bar */}
      <AnimatePresence>
        {showFloatingSearch && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl z-50 pointer-events-auto"
          >
             <form onSubmit={(e) => handleSearch(e)} className="relative flex items-center gap-2 group">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="New search..."
                  className="w-full h-16 pl-14 pr-32 bg-white/90 backdrop-blur-2xl border border-gray-200 rounded-[2rem] text-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 focus:outline-none transition-all shadow-2xl font-sans"
                />
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  {query && (
                    <button 
                      type="button" 
                      onClick={() => setQuery('')}
                      className="p-2 hover:bg-white rounded-full text-gray-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                  <button 
                    type="button"
                    onClick={toggleVoice}
                    className={cn(
                      "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
                      isListening ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-400 hover:text-blue-600"
                    )}
                  >
                    {isListening ? <Waveform /> : <Mic className="w-5 h-5" />}
                  </button>
                  <button 
                    type="submit"
                    className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>
             </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Mode Overlay */}
      <AnimatePresence>
        {isListening && view === 'chat' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-blue-600/95 backdrop-blur-3xl flex flex-col items-center justify-center text-white p-8"
          >
             <button 
              onClick={() => setIsListening(false)}
              className="absolute top-8 right-8 p-4 bg-white/10 hover:bg-white/20 rounded-full"
             >
                <X className="w-8 h-8" />
             </button>
             <div className="text-center space-y-12">
                <div className="flex items-center justify-center gap-4 h-32">
                   {[...Array(12)].map((_, i) => (
                      <motion.div 
                        key={i}
                        animate={{ height: [20, 100, 40, 120, 60, 20] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                        className="w-3 bg-white/40 rounded-full"
                      />
                   ))}
                </div>
                <div>
                   <h2 className="text-4xl font-black mb-4 tracking-tight leading-tight">Zivo AI is Listening...</h2>
                   <p className="text-xl text-blue-100 font-medium">আমি আপনার কথা শুনছি, কথা বলুন!</p>
                </div>
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-blue-600 animate-pulse shadow-2xl">
                   <Volume2 className="w-12 h-12" />
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
