import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageBubble } from './components/MessageBubble';
import { Message, UserProgress, LearningLevel, LearningMode } from './types';
import { generateChatResponse, generateSpeech } from './services/geminiService';
import { voiceService } from './services/voiceService';
import { Mic, Send, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: "Hello! I'm Aura, your AI Learning Assistant. I'm excited to help you master AI, Machine Learning, and LLMs. \n\nWhat would you like to start with today? We can dive into the basics, or if you're feeling ready, we can jump into some prompt engineering!",
      timestamp: Date.now(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('aura_progress');
    return saved ? JSON.parse(saved) : {
      completedTopics: [],
      quizScores: {},
      level: 'beginner',
      mode: 'mentor'
    };
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem('aura_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await generateChatResponse(
        `[Level: ${progress.level}, Mode: ${progress.mode}] ${text}`,
        history
      );

      let audioUrl: string | undefined;
      if (autoSpeak) {
        const url = await generateSpeech(responseText);
        if (url) audioUrl = url;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now(),
        audioUrl,
      };

      setMessages(prev => [...prev, aiMessage]);
      
      if (autoSpeak && audioUrl) {
        playAudio(audioUrl, aiMessage.id);
      }
    } catch (error) {
      console.error("Error generating response:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const playAudio = (url: string, messageId: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setIsPlaying(null);
    audio.play();
    setIsPlaying(messageId);
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(null);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      voiceService.stopListening();
    } else {
      voiceService.startListening(
        (text) => handleSendMessage(text),
        () => setIsListening(false)
      );
      setIsListening(true);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0f1115] text-slate-100 overflow-hidden">
      <Sidebar 
        progress={progress}
        onLevelChange={(level) => setProgress(prev => ({ ...prev, level }))}
        onModeChange={(mode) => setProgress(prev => ({ ...prev, mode }))}
        onToggleTopic={(topic) => setProgress(prev => {
          const completed = prev.completedTopics.includes(topic)
            ? prev.completedTopics.filter(t => t !== topic)
            : [...prev.completedTopics, topic];
          return { ...prev, completedTopics: completed };
        })}
      />

      <main className="flex-grow flex flex-col relative h-full">
        {/* Header */}
        <header className="h-16 border-bottom border-slate-800 flex items-center justify-between px-8 bg-slate-900/30 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Aura System Online</span>
            </div>
            <div className="h-4 w-[1px] bg-slate-700" />
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-blue-400" />
              <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">
                {progress.mode.replace('-', ' ')} Mode
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
                autoSpeak ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
            >
              {autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span className="text-[10px] uppercase font-bold tracking-wider">Auto-Voice</span>
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-grow overflow-y-auto px-8 py-8 custom-scrollbar relative">
          <div className="max-w-4xl mx-auto">
            <AnimatePresence>
              {messages.map((msg) => (
                <MessageBubble 
                  key={msg.id} 
                  message={msg} 
                  isPlaying={isPlaying === msg.id}
                  onPlayAudio={(url) => playAudio(url, msg.id)}
                  onStopAudio={stopAudio}
                />
              ))}
            </AnimatePresence>
            
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-slate-500 font-mono text-xs mb-8"
              >
                <div className="flex gap-1">
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                Aura is thinking...
              </motion.div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-8 bg-gradient-to-t from-[#0f1115] via-[#0f1115] to-transparent">
          <div className="max-w-4xl mx-auto relative">
            <div className="hardware-card bg-slate-900/80 backdrop-blur-xl border-slate-700 p-2 flex items-center gap-2 focus-within:border-blue-500/50 transition-all">
              <button 
                onClick={toggleListening}
                className={`p-3 rounded-xl transition-all ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-800 text-slate-400 hover:text-blue-400'
                }`}
                title={isListening ? "Stop Listening" : "Voice Input"}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
              
              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
                placeholder={isListening ? "Listening..." : "Ask Aura anything about AI..."}
                className="flex-grow bg-transparent border-none outline-none px-2 text-slate-200 placeholder:text-slate-600"
              />

              <button 
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || isTyping}
                className={`p-3 rounded-xl transition-all ${
                  !inputText.trim() || isTyping 
                    ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-500 glow-accent'
                }`}
              >
                <Send size={20} />
              </button>
            </div>
            
            <div className="mt-3 flex justify-center gap-6">
              <span className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-mono">Press Enter to Send</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-slate-600 font-mono">Voice Input Enabled</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
