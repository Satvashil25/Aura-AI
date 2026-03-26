import React from 'react';
import { TOPICS } from '../constants';
import { LearningLevel, LearningMode, UserProgress } from '../types';
import { BookOpen, Target, Zap, BarChart3, GraduationCap } from 'lucide-react';

interface SidebarProps {
  progress: UserProgress;
  onLevelChange: (level: LearningLevel) => void;
  onModeChange: (mode: LearningMode) => void;
  onToggleTopic: (topic: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ progress, onLevelChange, onModeChange, onToggleTopic }) => {
  return (
    <div className="w-80 h-full flex flex-col gap-6 p-6 border-r border-slate-800 bg-slate-900/50 overflow-y-auto custom-scrollbar">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center glow-accent">
          <GraduationCap size={24} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">AURA AI</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-blue-400 font-mono">Learning Mentor</p>
        </div>
      </div>

      <section>
        <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
          <Target size={14} /> Learning Mode
        </h2>
        <div className="grid grid-cols-1 gap-2">
          {(['mentor', 'interview', 'fast-track'] as LearningMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => onModeChange(mode)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all border ${
                progress.mode === mode 
                  ? 'bg-blue-600/20 border-blue-500 text-blue-100' 
                  : 'bg-slate-800/30 border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              {mode === 'mentor' && <BookOpen size={16} />}
              {mode === 'interview' && <Target size={16} />}
              {mode === 'fast-track' && <Zap size={16} />}
              <span className="capitalize">{mode.replace('-', ' ')}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
          <BarChart3 size={14} /> Proficiency Level
        </h2>
        <div className="flex gap-2">
          {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => onLevelChange(level)}
              className={`flex-1 py-2 rounded-md text-[10px] uppercase font-bold tracking-wider transition-all border ${
                progress.level === level
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </section>

      <section className="flex-grow">
        <h2 className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
          <BookOpen size={14} /> Curriculum
        </h2>
        <div className="space-y-3">
          {TOPICS.map((topic, index) => {
            const isCompleted = progress.completedTopics.includes(topic);
            return (
              <button 
                key={topic} 
                onClick={() => onToggleTopic(topic)}
                className="flex items-start gap-3 group w-full text-left hover:bg-slate-800/50 p-1 rounded-md transition-colors"
              >
                <div className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                  isCompleted ? 'bg-green-500 border-green-500' : 'border-slate-700'
                }`}>
                  {isCompleted && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
                <div className="flex flex-col">
                  <span className={`text-xs ${isCompleted ? 'text-slate-300' : 'text-slate-500'}`}>
                    {String(index + 1).padStart(2, '0')}. {topic}
                  </span>
                  {isCompleted && <span className="text-[9px] text-green-500 uppercase font-mono">Completed</span>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-auto pt-6 border-t border-slate-800">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] uppercase font-mono text-slate-400">Overall Progress</span>
            <span className="text-[10px] font-mono text-blue-400">
              {Math.round((progress.completedTopics.length / TOPICS.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-blue-500 h-full transition-all duration-500" 
              style={{ width: `${(progress.completedTopics.length / TOPICS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
