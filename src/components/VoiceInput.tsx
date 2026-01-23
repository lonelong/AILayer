import { Mic, MicOff } from 'lucide-react';
import { useState } from 'react';

interface VoiceInputProps {
  onResult: (text: string) => void;
  isListening: boolean;
  interimText?: string;  // 🆕 新增：实时识别文本
}

export const VoiceInput = ({ onResult, isListening, interimText }: VoiceInputProps) => {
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
            ? '请尽情说出你的需求，说完会自动结束'
            : '例如：我想买一张演唱会门票'}
        </p>
        
        {/* 🆕 实时显示识别结果 */}
        {interimText && (
          <div className="mt-6 p-4 bg-white rounded-2xl shadow-lg max-w-md mx-auto">
            <p className="text-sm text-gray-500 mb-2">正在识别...</p>
            <p className="text-lg text-gray-800 italic">
              "{interimText}"
            </p>
            <p className="text-xs text-purple-600 mt-2">
              🔴 继续说话，或等待 2 秒自动结束
            </p>
          </div>
        )}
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
