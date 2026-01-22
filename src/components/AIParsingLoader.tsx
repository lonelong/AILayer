import { Loader2, Sparkles } from 'lucide-react';

interface AIParsingLoaderProps {
  text?: string;
}

export const AIParsingLoader = ({ text }: AIParsingLoaderProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-purple-500 animate-ping opacity-20" />
        <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <Sparkles className="w-12 h-12 text-white animate-pulse" />
        </div>
      </div>

      <div className="mt-8 text-center space-y-3">
        <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          AI 正在理解您的需求
        </p>
        
        {text && (
          <div className="bg-gray-100 rounded-lg p-4 max-w-md">
            <p className="text-gray-700 italic">"{text}"</p>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">分析商品类型、预算、链偏好...</span>
        </div>
      </div>

      {/* 加载动画点 */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
};
