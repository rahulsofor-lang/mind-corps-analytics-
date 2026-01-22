
import React from 'react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  index: number;
  onAnswer?: (value: string) => void;
  selectedAnswer?: string;
  isReadOnly?: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ 
  question, 
  index, 
  onAnswer, 
  selectedAnswer,
  isReadOnly = false 
}) => {
  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-[32px] border border-white/5 p-6 md:p-8 transition-all hover:bg-white/[0.08] group">
      <div className="flex flex-col md:flex-row items-start gap-6">
        <span className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/5 text-blue-400 flex items-center justify-center font-black text-xs border border-white/5">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="flex-grow w-full">
          <h3 className="text-base md:text-xl font-bold text-white mb-8 leading-tight tracking-tight">{question.text}</h3>
          
          {question.type === 'multiple-choice' && question.options && (
            <div className="grid grid-cols-1 gap-3">
              {question.options.map((option) => (
                <button
                  key={option.id}
                  disabled={isReadOnly}
                  onClick={() => onAnswer?.(option.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-5 group/opt ${
                    selectedAnswer === option.id
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedAnswer === option.id ? 'bg-white border-white' : 'border-slate-700'
                  }`}>
                    {selectedAnswer === option.id && <div className="w-2 h-2 rounded-full bg-blue-600" />}
                  </div>
                  <span className={`text-sm md:text-base font-semibold ${selectedAnswer === option.id ? 'text-white' : 'text-slate-400'}`}>
                    {option.text}
                  </span>
                </button>
              ))}
            </div>
          )}

          {question.type === 'boolean' && (
            <div className="flex flex-col sm:flex-row gap-4">
              {['true', 'false'].map((val) => (
                <button
                  key={val}
                  disabled={isReadOnly}
                  onClick={() => onAnswer?.(val)}
                  className={`flex-1 py-5 px-8 rounded-2xl border font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 ${
                    selectedAnswer === val
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <i className={`fas ${val === 'true' ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                  {val === 'true' ? 'Confirmado' : 'Negado'}
                </button>
              ))}
            </div>
          )}

          {question.type === 'text' && (
            <textarea
              disabled={isReadOnly}
              value={selectedAnswer || ''}
              onChange={(e) => onAnswer?.(e.target.value)}
              placeholder="Entrada de dados estratégica..."
              className="w-full p-6 rounded-3xl bg-white/5 border border-white/5 focus:border-blue-500/50 outline-none min-h-[140px] text-white transition-all font-medium placeholder:text-slate-800"
            />
          )}

          {isReadOnly && question.explanation && (
            <div className="mt-8 p-6 bg-blue-500/5 rounded-[32px] border border-blue-500/10 flex gap-5 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex-shrink-0 flex items-center justify-center text-blue-400 border border-blue-500/10">
                <i className="fas fa-microchip"></i>
              </div>
              <div>
                <p className="text-[9px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2">Core Insights</p>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">{question.explanation}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
