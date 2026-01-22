import { useEffect, useState } from 'react';
import type { PaymentResult } from '@/types/payment';
import { CheckCircle2, ExternalLink, Home, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PaymentSuccessProps {
  result: PaymentResult;
  onBackHome: () => void;
}

export const PaymentSuccess = ({ result, onBackHome }: PaymentSuccessProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // 播放庆祝动画
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const handleCopyTxHash = async () => {
    if (result.txHash) {
      await navigator.clipboard.writeText(result.txHash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getExplorerUrl = () => {
    if (!result.txHash || !result.nft) return '#';
    
    const explorers: Record<string, string> = {
      ethereum: 'https://etherscan.io',
      sepolia: 'https://sepolia.etherscan.io',
      polygon: 'https://polygonscan.com',
      base: 'https://basescan.org',
    };

    const baseUrl = explorers[result.nft.chain] || explorers.ethereum;
    return `${baseUrl}/tx/${result.txHash}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden">
        {/* 成功标题 */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-8 text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-bounce">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <h2 className="text-4xl font-bold mb-2">支付成功！</h2>
          <p className="text-green-100 text-lg">
            恭喜您成功购买 NFT
          </p>
        </div>

        {/* NFT 信息 */}
        {result.nft && (
          <div className="p-8 border-b">
            <h3 className="text-xl font-semibold mb-4 text-center">
              您已拥有
            </h3>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6">
              <div className="flex gap-6 items-center">
                <img
                  src={result.nft.image}
                  alt={result.nft.name}
                  className="w-32 h-32 rounded-xl object-cover shadow-lg"
                />
                <div className="flex-1">
                  <h4 className="text-2xl font-bold mb-2">{result.nft.name}</h4>
                  <p className="text-gray-600 mb-3 line-clamp-2">
                    {result.nft.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      {result.nft.collection}
                    </span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold capitalize">
                      {result.nft.chain}
                    </span>
                    {result.nft.rarity && (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold uppercase">
                        {result.nft.rarity}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 交易信息 */}
        <div className="p-8 space-y-4">
          <h3 className="text-xl font-semibold mb-4">交易详情</h3>

          {/* 交易哈希 */}
          {result.txHash && (
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">
                  交易哈希
                </span>
                <button
                  onClick={handleCopyTxHash}
                  className="flex items-center gap-1 px-3 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-green-600">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
              <code className="block text-sm bg-white p-3 rounded-lg border border-gray-200 break-all font-mono">
                {result.txHash}
              </code>
            </div>
          )}

          {/* 区块编号 */}
          {result.blockNumber && (
            <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
              <span className="text-gray-700">区块编号</span>
              <span className="font-semibold">#{result.blockNumber}</span>
            </div>
          )}

          {/* 交易时间 */}
          <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl">
            <span className="text-gray-700">交易时间</span>
            <span className="font-semibold">
              {new Date(result.timestamp).toLocaleString('zh-CN')}
            </span>
          </div>

          {/* 价格 */}
          {result.nft && (
            <div className="flex items-center justify-between py-3 px-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
              <span className="font-semibold text-gray-700">支付金额</span>
              <span className="text-xl font-bold text-purple-600">
                {result.nft.price.amount} {result.nft.price.currency}
              </span>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="p-8 pt-0 flex flex-col gap-3">
          {/* 查看区块链浏览器 */}
          {result.txHash && (
            <a
              href={getExplorerUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg hover:shadow-xl"
            >
              <ExternalLink className="w-5 h-5" />
              在区块链浏览器中查看
            </a>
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

        {/* 额外提示 */}
        <div className="px-8 pb-8">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-sm text-blue-900">
              <span className="font-semibold">提示：</span>
              您的 NFT 已经成功上链，您可以在 MetaMask 钱包或 OpenSea 等 NFT 市场查看您的资产。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
