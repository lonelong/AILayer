import { useState, useMemo } from 'react';
import type { NFT } from '@/types/nft';
import type { PaymentPlan } from '@/types/payment';
import type { ChainRecommendation } from '@/services/chainSelectorService';
import { walletService } from '@/services/walletService';
import { AlertCircle, Shield, Wallet, Network, Zap, X, TrendingUp, CheckCircle2, RefreshCw } from 'lucide-react';

interface PaymentConfirmProps {
  nft: NFT;
  plan: PaymentPlan;
  walletAddress?: string;
  currentChainId?: number;
  chainRecommendation?: ChainRecommendation;
  onConfirm: () => void;
  onCancel: () => void;
  onChainSwitched?: () => void;
}

export const PaymentConfirm = ({
  nft,
  plan,
  walletAddress,
  currentChainId,
  chainRecommendation,
  onConfirm,
  onCancel,
  onChainSwitched,
}: PaymentConfirmProps) => {
  console.log('💰 PaymentConfirm 组件初始化:');
  console.log('   - nft.chain:', nft.chain);
  console.log('   - currentChainId:', currentChainId);
  console.log('   - walletAddress:', walletAddress);
  
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  // 链 ID 映射
  const CHAIN_IDS: Record<string, number> = {
    ethereum: 1,
    sepolia: 11155111,
    polygon: 137,
    'polygon-mumbai': 80001,
    base: 8453,
    arbitrum: 42161,
    optimism: 10,
    'hashkey-testnet': 177,
    'hashkey': 77,
  };

  const nftChainId = CHAIN_IDS[nft.chain.toLowerCase()] || 0;

  // 检测是否需要切换链
  const needsSwitchChain = useMemo(() => {
    if (!currentChainId || !nftChainId) return false;
    return currentChainId !== nftChainId && !hasSwitched;
  }, [currentChainId, nftChainId, hasSwitched]);

  // 获取链名称
  const getChainName = (chainId: number): string => {
    const entry = Object.entries(CHAIN_IDS).find(([_, id]) => id === chainId);
    if (!entry) return `Chain ${chainId}`;
    const name = entry[0];
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  // 处理切换链
  const handleSwitchChain = async () => {
    console.log('🔄 开始切换链:', nft.chain);
    setIsSwitching(true);
    setSwitchError(null);
    
    try {
      await walletService.switchNetwork(nft.chain);
      console.log('✅ 切链成功');
      setHasSwitched(true);
      setSwitchError(null);
      if (onChainSwitched) {
        onChainSwitched();
      }
    } catch (error: any) {
      console.error('❌ 切链失败:', error);
      let errorMessage = '切换失败';
      if (error.code === 4001) {
        errorMessage = '您拒绝了切换请求';
      } else if (error.code === 4902) {
        errorMessage = `请先添加 ${nft.chain} 网络`;
      } else if (error.code === -32002) {
        errorMessage = '请在 MetaMask 中确认';
      } else if (error.message) {
        errorMessage = error.message;
      }
      setSwitchError(errorMessage);
    } finally {
      setIsSwitching(false);
    }
  };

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
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl flex flex-col">
        
        {/* ========== 顶部标题栏 ========== */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-5 rounded-t-3xl flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-7 h-7" />
              <div>
                <h2 className="text-xl font-bold">确认交易</h2>
                <p className="text-purple-100 text-sm">请仔细核对交易信息</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
              disabled={isConfirming}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========== 主内容区域（无滚动条）========== */}
        <div className="flex-1 flex flex-col p-5 overflow-hidden">
          
          {/* ========== 购买商品（占满整行）========== */}
          <div className="mb-4">
            <h3 className="text-base font-semibold mb-2 flex items-center gap-2 text-gray-800">
              <img src={nft.image} alt={nft.name} className="w-5 h-5 rounded" />
              购买商品
            </h3>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-3 border border-purple-100 flex gap-3">
              <img
                src={nft.image}
                alt={nft.name}
                className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-lg mb-1 text-gray-900">{nft.name}</h4>
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                  {nft.description}
                </p>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">系列</span>
                    <span className="font-semibold text-gray-800">{nft.collection}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">网络</span>
                    <span className="font-semibold text-blue-600 capitalize">{nft.chain}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">价格</span>
                    <span className="font-bold text-purple-600">
                      {nft.price.amount} {nft.price.currency}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ========== 网络切换提示（如果需要）========== */}
          {needsSwitchChain && (
            <div className="mb-3">
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-amber-900 mb-1">需要切换网络</h4>
                    <p className="text-sm text-amber-800 mb-3">
                      当前钱包网络与商品网络不一致，请先切换网络
                    </p>
                    
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1 bg-white rounded-lg p-2 text-center">
                        <div className="text-xs text-gray-500 mb-1">当前网络</div>
                        <div className="text-sm font-semibold text-gray-900">
                          {currentChainId ? getChainName(currentChainId) : '未知'}
                        </div>
                      </div>
                      <div className="text-gray-400">→</div>
                      <div className="flex-1 bg-white rounded-lg p-2 text-center">
                        <div className="text-xs text-gray-500 mb-1">目标网络</div>
                        <div className="text-sm font-semibold text-blue-600">
                          {nft.chain.charAt(0).toUpperCase() + nft.chain.slice(1)}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleSwitchChain}
                      disabled={isSwitching}
                      className="w-full px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-sm font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSwitching ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          切换中...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          切换到 {nft.chain.charAt(0).toUpperCase() + nft.chain.slice(1)}
                        </>
                      )}
                    </button>

                    {switchError && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                        {switchError}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========== 切换成功提示 ========== */}
          {hasSwitched && (
            <div className="mb-3">
              <div className="bg-green-50 border-2 border-green-300 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <h4 className="font-bold text-green-900 text-sm">网络切换成功</h4>
                    <p className="text-xs text-green-800">现在可以继续支付了</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========== 中间左右两列 ========== */}
          <div className="flex-1 flex gap-4 min-h-0">
            
            {/* ========== 左列：AI智能分析 + 选择原因 ========== */}
            <div className="flex-1 flex flex-col gap-3">
              
              {/* AI 智能分析 */}
              {chainRecommendation && (
                <div>
                  <h3 className="text-base font-semibold mb-2 text-gray-800">AI 智能分析</h3>
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex gap-2 mb-3">
                      <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-blue-900 text-sm mb-1">
                          推荐使用 {chainRecommendation.recommended.chainName}
                        </h4>
                        <p className="text-xs text-blue-800">
                          {chainRecommendation.reason}
                        </p>
                      </div>
                    </div>
                    
                    {/* 评分 */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white/70 rounded-lg p-2">
                        <div className="text-xs text-gray-600">Gas 评分</div>
                        <div className="text-sm font-bold text-blue-900">
                          {chainRecommendation.recommended.gasScore}/100
                        </div>
                      </div>
                      <div className="bg-white/70 rounded-lg p-2">
                        <div className="text-xs text-gray-600">余额评分</div>
                        <div className="text-sm font-bold text-blue-900">
                          {chainRecommendation.recommended.balanceScore}/100
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 选择原因 */}
              {plan.decisionReasons && plan.decisionReasons.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold mb-2 text-gray-800">选择原因</h3>
                  <div className="space-y-2">
                    {plan.decisionReasons.slice(0, 4).map((reason, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm bg-gray-50 rounded-lg p-2">
                        <span className="text-base flex-shrink-0">{reason.startsWith('⚠') ? '⚠️' : '✅'}</span>
                        <span className="flex-1 text-gray-700 leading-relaxed">
                          {reason.replace(/^[✅⚠️]\s*/, '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ========== 右列：交易详情 + 钱包信息 ========== */}
            <div className="flex-1 flex flex-col gap-3">
              
              {/* 交易详情 */}
              <div>
                <h3 className="text-base font-semibold mb-2 text-gray-800">交易详情</h3>
                <div className="space-y-2">
                  {/* 商品价格 */}
                  <div className="flex items-center justify-between py-2.5 px-3 bg-purple-50 rounded-lg">
                    <span className="text-sm text-gray-700">商品价格</span>
                    <span className="font-bold text-base text-purple-600">
                      {nft.price.amount} {nft.price.currency}
                    </span>
                  </div>

                  {/* Gas 费 */}
                  <div className="flex items-center justify-between py-2.5 px-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-gray-700">Gas 费</span>
                    </div>
                    <span className="font-semibold text-sm">≈ {estimatedGas.toFixed(6)} ETH</span>
                  </div>

                  {/* 总计 */}
                  <div className="py-3 px-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border-2 border-purple-200">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-sm">总计</span>
                      <div className="text-right">
                        <div className="font-bold text-lg text-purple-600">
                          {(nft.price.amount + estimatedGas).toFixed(6)} ETH
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-600">
                        ≈ ${((nft.price.amount + estimatedGas) * 2000).toFixed(2)} USD
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 钱包信息 */}
              <div>
                <h3 className="text-base font-semibold mb-2 text-gray-800">钱包信息</h3>
                <div className="space-y-2">
                  {/* 钱包地址 */}
                  <div className="flex items-center gap-2 py-2 px-3 bg-gray-50 rounded-lg">
                    <Wallet className="w-4 h-4 text-purple-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 mb-0.5">钱包地址</div>
                      {walletAddress ? (
                        <code className="text-xs font-mono block truncate">
                          {walletAddress}
                        </code>
                      ) : (
                        <span className="text-xs text-red-600">未连接</span>
                      )}
                    </div>
                  </div>

                  {/* 网络 */}
                  <div className="flex items-center gap-2 py-2 px-3 bg-gray-50 rounded-lg">
                    <Network className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-xs text-gray-500 mb-0.5">网络</div>
                      <span className="text-sm font-semibold capitalize">{nft.chain}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ========== 安全提示（底部）========== */}
          {plan.riskNotes && plan.riskNotes.length > 0 && (
            <div className="mt-3">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="flex gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-amber-900 text-sm mb-1">安全提示</h4>
                    <ul className="text-xs text-amber-800 space-y-0.5">
                      {plan.riskNotes.slice(0, 3).map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========== 底部操作按钮（居中，较短）========== */}
        <div className="p-4 border-t flex justify-center gap-3 flex-shrink-0">
          <button
            onClick={onCancel}
            disabled={isConfirming}
            className="w-32 px-5 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirming || needsSwitchChain}
            className="w-40 px-5 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
          >
            {isConfirming ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                处理中...
              </div>
            ) : needsSwitchChain ? (
              '请先切换网络'
            ) : (
              '确认并支付'
            )}
          </button>
        </div>

      </div>
    </div>
  );
};