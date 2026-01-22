import { useState } from 'react';
import type { NFT } from '@/types/nft';
import type { PaymentPlan } from '@/types/payment';
import { AlertCircle, Shield, Wallet, Network, Zap, X } from 'lucide-react';

interface PaymentConfirmProps {
  nft: NFT;
  plan: PaymentPlan;
  walletAddress?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PaymentConfirm = ({
  nft,
  plan,
  walletAddress,
  onConfirm,
  onCancel,
}: PaymentConfirmProps) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error('确认支付失败:', error);
      setIsConfirming(false);
    }
  };

  const estimatedGas = plan.estimatedGas
    ? (parseFloat(plan.estimatedGas.gasLimit) * parseFloat(plan.estimatedGas.maxFeePerGas)) / 1e18
    : 0.001;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 标题栏 */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8" />
              <div>
                <h2 className="text-2xl font-bold">确认交易</h2>
                <p className="text-purple-100 text-sm">请仔细核对交易信息</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
              disabled={isConfirming}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* 商品信息 */}
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <img src={nft.image} alt={nft.name} className="w-6 h-6 rounded" />
            购买商品
          </h3>
          <div className="bg-gray-50 rounded-2xl p-4 flex gap-4">
            <img
              src={nft.image}
              alt={nft.name}
              className="w-24 h-24 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h4 className="font-bold text-lg mb-1">{nft.name}</h4>
              <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                {nft.description}
              </p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-500">系列:</span>
                <span className="font-semibold">{nft.collection}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 交易详情 */}
        <div className="p-6 border-b space-y-4">
          <h3 className="text-lg font-semibold mb-4">交易详情</h3>

          {/* 价格 */}
          <div className="flex items-center justify-between py-3 px-4 bg-purple-50 rounded-xl">
            <span className="text-gray-700">商品价格</span>
            <span className="font-bold text-xl text-purple-600">
              {nft.price.amount} {nft.price.currency}
            </span>
          </div>

          {/* Gas 费 */}
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="text-gray-700">预估 Gas 费</span>
            </div>
            <span className="font-semibold">≈ {estimatedGas.toFixed(6)} ETH</span>
          </div>

          {/* 总计 */}
          <div className="flex items-center justify-between py-4 px-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl border-2 border-purple-200">
            <span className="font-bold text-lg">总计</span>
            <div className="text-right">
              <div className="font-bold text-2xl text-purple-600">
                {(nft.price.amount + estimatedGas).toFixed(6)} ETH
              </div>
              <div className="text-sm text-gray-600">
                ≈ ${((nft.price.amount + estimatedGas) * 2000).toFixed(2)} USD
              </div>
            </div>
          </div>
        </div>

        {/* 决策解释 */}
        {plan.decisionReasons && plan.decisionReasons.length > 0 && (
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold mb-4">为什么选择这条链？</h3>
            <div className="space-y-2">
              {plan.decisionReasons.map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-lg">{reason.startsWith('⚠') ? '⚠️' : '✅'}</span>
                  <span className="flex-1">{reason.replace(/^[✅⚠️]\s*/, '')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 风险提示 */}
        {plan.riskNotes && plan.riskNotes.length > 0 && (
          <div className="p-6 border-b">
            <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-amber-900 mb-2">安全提示</h4>
                <ul className="text-sm text-amber-800 space-y-1">
                  {plan.riskNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 钱包和网络信息 */}
        <div className="p-6 border-b space-y-3">
          <h3 className="text-lg font-semibold mb-4">钱包信息</h3>

          {/* 钱包地址 */}
          <div className="flex items-center gap-3 py-3 px-4 bg-gray-50 rounded-xl">
            <Wallet className="w-5 h-5 text-purple-500" />
            <div className="flex-1">
              <div className="text-sm text-gray-500 mb-1">钱包地址</div>
              {walletAddress ? (
                <code className="text-sm font-mono">
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </code>
              ) : (
                <span className="text-sm text-red-600">钱包未连接</span>
              )}
            </div>
          </div>

          {/* 网络 */}
          <div className="flex items-center gap-3 py-3 px-4 bg-gray-50 rounded-xl">
            <Network className="w-5 h-5 text-blue-500" />
            <div className="flex-1">
              <div className="text-sm text-gray-500 mb-1">网络</div>
              <span className="font-semibold capitalize">{nft.chain}</span>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="p-6 flex gap-4">
          <button
            onClick={onCancel}
            disabled={isConfirming}
            className="flex-1 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirming}
            className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {isConfirming ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                处理中...
              </div>
            ) : (
              '确认并支付'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
