import { useEffect, useState } from 'react';
import type { PaymentPlan } from '@/types/payment';
import { CheckCircle2, Circle, Loader2, AlertCircle } from 'lucide-react';

interface PaymentExecutingProps {
  plan: PaymentPlan;
  currentStepId: string | null;
  onComplete?: () => void;
}

export const PaymentExecuting = ({
  plan,
  currentStepId,
  onComplete,
}: PaymentExecutingProps) => {
  const [animatedSteps, setAnimatedSteps] = useState<string[]>([]);

  useEffect(() => {
    // 动画效果：逐步显示步骤
    const timer = setTimeout(() => {
      if (animatedSteps.length < plan.steps.length) {
        setAnimatedSteps([...animatedSteps, plan.steps[animatedSteps.length].id]);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [animatedSteps, plan.steps]);

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-6 h-6 text-green-500" />;
      case 'processing':
        return <Loader2 className="w-6 h-6 text-purple-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-6 h-6 text-red-500" />;
      default:
        return <Circle className="w-6 h-6 text-gray-300" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'processing':
        return 'bg-purple-50 border-purple-200 shadow-lg';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const completedSteps = plan.steps.filter((s) => s.status === 'completed').length;
  const progressPercentage = (completedSteps / plan.totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-8">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          </div>
          <h2 className="text-3xl font-bold mb-2">正在处理支付</h2>
          <p className="text-gray-600">
            请在钱包中确认交易，请勿关闭此页面
          </p>
        </div>

        {/* 进度条 */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">
              进度: {completedSteps} / {plan.totalSteps}
            </span>
            <span className="text-sm font-semibold text-purple-600">
              {progressPercentage.toFixed(0)}%
            </span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* NFT 信息 */}
        <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 mb-8 flex items-center gap-4">
          <img
            src={plan.nft.image}
            alt={plan.nft.name}
            className="w-16 h-16 rounded-xl object-cover"
          />
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">{plan.nft.name}</h3>
            <p className="text-purple-700 font-semibold">
              {plan.nft.price.amount} {plan.nft.price.currency}
            </p>
          </div>
        </div>

        {/* 步骤列表 */}
        <div className="space-y-4">
          {plan.steps.map((step, index) => {
            const isAnimated = animatedSteps.includes(step.id);
            const isActive = step.id === currentStepId;

            return (
              <div
                key={step.id}
                className={`transform transition-all duration-300 ${
                  isAnimated
                    ? 'translate-x-0 opacity-100'
                    : 'translate-x-4 opacity-0'
                }`}
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                <div
                  className={`border-2 rounded-xl p-4 transition-all ${getStepColor(
                    step.status
                  )} ${isActive ? 'scale-[1.02]' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* 图标 */}
                    <div className="flex-shrink-0 mt-1">
                      {getStepIcon(step.status)}
                    </div>

                    {/* 内容 */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900">
                          {step.name}
                        </h4>
                        {step.status === 'processing' && (
                          <span className="px-2 py-0.5 bg-purple-500 text-white text-xs rounded-full animate-pulse">
                            进行中
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {step.description}
                      </p>
                      {step.error && (
                        <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded text-sm text-red-700">
                          {step.error}
                        </div>
                      )}
                    </div>

                    {/* 步骤编号 */}
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
                        {index + 1}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 提示信息 */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">i</span>
              </div>
            </div>
            <div className="flex-1 text-sm text-blue-900">
              <p className="font-semibold mb-1">温馨提示</p>
              <ul className="space-y-1 text-blue-800">
                <li>• 如果 MetaMask 弹窗未出现，请检查浏览器扩展</li>
                <li>• 交易提交后需要等待区块链确认</li>
                <li>• 确认时间取决于网络拥堵情况</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
