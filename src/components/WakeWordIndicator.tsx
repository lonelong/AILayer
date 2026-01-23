import { Mic, MicOff } from 'lucide-react';

interface WakeWordIndicatorProps {
  state: 'idle' | 'listening' | 'awake' | 'processing';
  wakeWords: string[];
}

export const WakeWordIndicator = ({ state, wakeWords }: WakeWordIndicatorProps) => {
  const getStateInfo = () => {
    switch (state) {
      case 'idle':
        return {
          icon: <MicOff className="w-5 h-5" />,
          text: '未激活',
          bgColor: 'bg-gray-500',
          animation: '',
        };
      case 'listening':
        return {
          icon: <Mic className="w-5 h-5" />,
          text: `正在监听唤醒词（${wakeWords[0]}）`,
          bgColor: 'bg-blue-500',
          animation: 'animate-pulse',
        };
      case 'awake':
        return {
          icon: <Mic className="w-5 h-5" />,
          text: '已唤醒，请说出指令',
          bgColor: 'bg-green-500',
          animation: 'animate-bounce',
        };
      case 'processing':
        return {
          icon: <Mic className="w-5 h-5" />,
          text: '处理中...',
          bgColor: 'bg-purple-500',
          animation: 'animate-spin',
        };
    }
  };

  const stateInfo = getStateInfo();

  if (state === 'idle') {
    return null; // 未激活时不显示
  }

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-white rounded-full shadow-2xl px-6 py-3 flex items-center gap-3">
        {/* 状态图标 */}
        <div className={`p-2 rounded-full ${stateInfo.bgColor} ${stateInfo.animation}`}>
          <div className="text-white">
            {stateInfo.icon}
          </div>
        </div>

        {/* 状态文本 */}
        <div>
          <p className="text-sm font-semibold text-gray-800">
            {stateInfo.text}
          </p>
          {state === 'awake' && (
            <p className="text-xs text-gray-500">
              8 秒内自动结束
            </p>
          )}
        </div>

        {/* 波形指示器（监听和唤醒状态） */}
        {(state === 'listening' || state === 'awake') && (
          <div className="flex gap-1 ml-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className={`w-1 h-4 rounded-full ${
                  state === 'awake' ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{
                  animation: 'wave 1s ease-in-out infinite',
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* 波形动画样式 */}
      <style>{`
        @keyframes wave {
          0%, 100% { height: 8px; }
          50% { height: 16px; }
        }
      `}</style>
    </div>
  );
};
