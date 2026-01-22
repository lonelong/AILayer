import { Mic, MicOff } from 'lucide-react';
import { useState } from 'react';

interface VoiceInputProps {
  onResult: (text: string) => void;
  isListening: boolean;
}

export const VoiceInput = ({ onResult, isListening }: VoiceInputProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="relative">
        {/* 波纹动画 */}
        {isListening && (
          <>
            <div className="absolute inset-0 rounded-full bg-purple-500 animate-ping opacity-75" />
            <div className="absolute inset-0 rounded-full bg-purple-500 animate-pulse opacity-50" />
          </>
        )}
        
        {/* 麦克风按钮 */}
        <button
          className={`
            relative z-10 w-32 h-32 rounded-full flex items-center justify-center
            transition-all duration-300 transform hover:scale-110
            ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 shadow-2xl'
                : 'bg-purple-500 hover:bg-purple-600 shadow-xl'
            }
          `}
        >
          {isListening ? (
            <MicOff className="w-16 h-16 text-white" />
          ) : (
            <Mic className="w-16 h-16 text-white" />
          )}
        </button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-xl font-semibold mb-2">
          {isListening ? '🎤 正在聆听...' : '点击麦克风开始说话'}
        </p>
        <p className="text-gray-600 text-sm">
          {isListening
            ? '说完后会自动停止'
            : '例如：我想买一张演唱会门票'}
        </p>
      </div>

      {/* 音频波形指示器 */}
      {isListening && (
        <div className="flex gap-1 mt-6">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-1 h-8 bg-purple-500 rounded-full wave-bar"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
