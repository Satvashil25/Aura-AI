import React from 'react';
import { Message } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Bot, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

interface MessageBubbleProps {
  message: Message;
  isPlaying: boolean;
  onPlayAudio: (url: string) => void;
  onStopAudio: () => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isPlaying, onPlayAudio, onStopAudio }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600' : 'bg-slate-700'}`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>
        
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-3 rounded-2xl hardware-card ${isUser ? 'bg-blue-900/30 border-blue-500/30' : 'bg-slate-800/50'}`}>
            <div className="markdown-body text-sm md:text-base">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.text}
              </ReactMarkdown>
            </div>
            
            {!isUser && message.audioUrl && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => isPlaying ? onStopAudio() : onPlayAudio(message.audioUrl!)}
                  className="p-1.5 rounded-full hover:bg-slate-700 transition-colors text-blue-400"
                  title={isPlaying ? "Stop Voice" : "Listen to Aura"}
                >
                  {isPlaying ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-mono">Audio Response Available</span>
              </div>
            )}
          </div>
          <span className="text-[10px] mt-1 text-slate-500 font-mono">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
