import { XCircle, Home, RefreshCw, AlertTriangle } from 'lucide-react';

interface PaymentFailedProps {
  error: string;
  onRetry?: () => void;
  onBackHome: () => void;
}

export const PaymentFailed = ({
  error,
  onRetry,
  onBackHome,
}: PaymentFailedProps) => {
  const getErrorMessage = (errorText: string) => {
    // 解析常见错误
    if (errorText.includes('insufficient funds')) {
      return {
        title: '余额不足',
        description: '您的钱包余额不足以完成此交易，请充值后重试。',
        suggestion: '检查您的钱包余额是否足够支付商品价格和 Gas 费用。',
      };
    }
    if (errorText.includes('user rejected') || errorText.includes('User denied')) {
      return {
        title: '交易被取消',
        description: '您已取消此次交易。',
        suggestion: '如需继续购买，请重新发起交易并在 MetaMask 中确认。',
      };
    }
    if (errorText.includes('network')) {
      return {
        title: '网络错误',
        description: '区块链网络出现问题，交易无法完成。',
        suggestion: '请检查网络连接，或稍后重试。',
      };
    }
    if (errorText.includes('gas')) {
      return {
        title: 'Gas 费用问题',
        description: 'Gas 费用设置可能不正确或网络拥堵。',
        suggestion: '尝试增加 Gas 费用或在网络不拥堵时重试。',
      };
    }

    return {
      title: '交易失败',
      description: errorText,
      suggestion: '请检查错误信息并重试，或联系客服获取帮助。',
    };
  };

  const errorInfo = getErrorMessage(error);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden">
        {/* 错误标题 */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-8 text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-pulse">
            <XCircle className="w-16 h-16" />
          </div>
          <h2 className="text-4xl font-bold mb-2">{errorInfo.title}</h2>
          <p className="text-red-100 text-lg">
            很抱歉，交易未能完成
          </p>
        </div>

        {/* 错误详情 */}
        <div className="p-8 space-y-6">
          {/* 错误描述 */}
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 mb-2">
                  错误信息
                </h3>
                <p className="text-red-800 leading-relaxed">
                  {errorInfo.description}
                </p>
              </div>
            </div>
          </div>

          {/* 建议 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
              解决建议
            </h3>
            <p className="text-blue-800 leading-relaxed">
              {errorInfo.suggestion}
            </p>
          </div>

          {/* 详细错误信息（可展开） */}
          <details className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <summary className="font-semibold text-gray-700 cursor-pointer hover:text-gray-900">
              查看详细错误信息
            </summary>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <code className="block text-sm bg-white p-3 rounded border border-gray-200 break-all text-red-600">
                {error}
              </code>
            </div>
          </details>

          {/* 常见问题 */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-semibold text-gray-900 mb-3">
              常见问题
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-purple-500 font-bold">•</span>
                <span>确保您的 MetaMask 钱包已解锁</span>
              </li>
              <li className="flex gap-2">
                <span className="text-purple-500 font-bold">•</span>
                <span>检查钱包是否连接到正确的网络</span>
              </li>
              <li className="flex gap-2">
                <span className="text-purple-500 font-bold">•</span>
                <span>确认账户余额足够支付商品和 Gas 费用</span>
              </li>
              <li className="flex gap-2">
                <span className="text-purple-500 font-bold">•</span>
                <span>尝试增加 Gas 费用以加快交易确认</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="p-8 pt-0 flex flex-col gap-3">
          {/* 重试按钮 */}
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5" />
              重新尝试
            </button>
          )}

          {/* 返回首页 */}
          <button
            onClick={onBackHome}
            className="flex items-center justify-center gap-2 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            <Home className="w-5 h-5" />
            返回首页
          </button>
        </div>

        {/* 底部提示 */}
        <div className="px-8 pb-8">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-900">
              <span className="font-semibold">需要帮助？</span>
              如果问题持续存在，请点击页面底部的反馈按钮联系我们的客服团队。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
