import { Mic, Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export const WelcomeScreen = ({ onStart }: WelcomeScreenProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center gradient-bg">
      <div className="text-center text-white p-8 max-w-2xl">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 rounded-full mb-6">
            <Sparkles className="w-12 h-12" />
          </div>
          <h1 className="text-5xl font-bold mb-4">Voice Web3 Pay</h1>
          <p className="text-xl text-white/90">
            AI 驱动的 Web3 语音购物平台
          </p>
        </div>

        <div className="space-y-6 mb-12">
          <div className="glass rounded-2xl p-6 text-left">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Mic className="w-5 h-5" />
              零学习成本
            </h3>
            <p className="text-white/80 text-sm">
              语音交互，无需了解钱包、Gas、签名等概念
            </p>
          </div>

          <div className="glass rounded-2xl p-6 text-left">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              AI 智能理解
            </h3>
            <p className="text-white/80 text-sm">
              自动识别商品类型、预算、链偏好
            </p>
          </div>

          <div className="glass rounded-2xl p-6 text-left">
            <h3 className="font-semibold mb-2">⚡ 一站式体验</h3>
            <p className="text-white/80 text-sm">
              发现 → 购买 → 支付 → 使用全流程打通
            </p>
          </div>
        </div>

        <button
          onClick={onStart}
          className="group relative px-8 py-4 bg-white text-purple-600 rounded-full font-semibold text-lg hover:bg-white/90 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
        >
          <span className="flex items-center gap-2">
            <Mic className="w-6 h-6 group-hover:animate-pulse" />
            开始语音购物
          </span>
        </button>

        <p className="mt-6 text-sm text-white/60">
          试试说："我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
        </p>
      </div>
    </div>
  );
};
