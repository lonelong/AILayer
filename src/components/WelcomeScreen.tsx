import { Mic, Sparkles, Volume2 } from 'lucide-react';
import { Web3GradientBg } from './Web3GradientBg';

interface WelcomeScreenProps {
  onStart: () => void;
  onStartWakeWord: () => void;  // 新增：启动唤醒词模式
}

export const WelcomeScreen = ({ onStart, onStartWakeWord }: WelcomeScreenProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* 🎨 Web3 动态渐变背景 */}
      <Web3GradientBg />
      
      {/* 内容层 - 需要设置 relative 和 z-index 以显示在背景之上 */}
      <div className="text-center text-white p-8 max-w-2xl relative z-10">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-6 shadow-2xl">
            <Sparkles className="w-12 h-12" />
          </div>
          <h1 className="text-5xl font-bold mb-4 drop-shadow-lg">Voice Web3 Pay</h1>
          <p className="text-xl text-white/90 drop-shadow-md">
            AI 驱动的 Web3 语音购物平台
          </p>
        </div>

        <div className="space-y-6 mb-12">
          <div className="glass rounded-2xl p-6 text-left backdrop-blur-md bg-white/10 shadow-xl hover:bg-white/15 transition-all duration-300">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Mic className="w-5 h-5" />
              零学习成本
            </h3>
            <p className="text-white/80 text-sm">
              语音交互，无需了解钱包、Gas、签名等概念
            </p>
          </div>

          <div className="glass rounded-2xl p-6 text-left backdrop-blur-md bg-white/10 shadow-xl hover:bg-white/15 transition-all duration-300">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              AI 智能理解
            </h3>
            <p className="text-white/80 text-sm">
              自动识别商品类型、预算、链偏好
            </p>
          </div>

          <div className="glass rounded-2xl p-6 text-left backdrop-blur-md bg-white/10 shadow-xl hover:bg-white/15 transition-all duration-300">
            <h3 className="font-semibold mb-2">⚡ 一站式体验</h3>
            <p className="text-white/80 text-sm">
              发现 → 购买 → 支付 → 使用全流程打通
            </p>
          </div>
        </div>

        {/* 按钮组 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {/* 唤醒词模式按钮（推荐） */}
          <button
            onClick={onStartWakeWord}
            className="hidden group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg w-full sm:w-auto"
          >
            <span className="flex items-center gap-2 justify-center">
              <Volume2 className="w-6 h-6 group-hover:animate-pulse" />
              唤醒词模式
              <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">推荐</span>
            </span>
          </button>

          {/* 传统点击模式 */}
          <button
            onClick={onStart}
            className="group relative px-8 py-4 bg-white text-purple-600 rounded-full font-semibold text-lg hover:bg-white/90 transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg w-full sm:w-auto"
          >
            <span className="flex items-center gap-2 justify-center">
              <Mic className="w-6 h-6 group-hover:animate-pulse" />
              点击说话
            </span>
          </button>
        </div>

        <div className="mt-8 space-y-3">
          <p className="text-sm text-white/90 drop-shadow-md font-semibold">
            💡 <strong>唤醒词模式</strong>：说 "小智" 唤醒，然后说出需求
          </p>
          <p className="text-sm text-white/70 drop-shadow-md">
            例如："小智，我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
          </p>
          <p className="text-xs text-white/60 drop-shadow-md mt-4">
            也可以说："小智，选择第一个" 或 "小智，确认支付"
          </p>
        </div>
      </div>
    </div>
  );
};
