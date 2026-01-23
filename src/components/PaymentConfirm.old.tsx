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
  currentChainId?: number;  // 🆕 新增：当前钱包链 ID
  chainRecommendation?: ChainRecommendation;
  onConfirm: () => void;
  onCancel: () => void;
  onChainSwitched?: () => void;  // 🆕 新增：切链成功回调
}

export const PaymentConfirm = ({
  nft,
  plan,
  walletAddress,
  currentChainId,  // 🆕 新增
  chainRecommendation,
  onConfirm,
  onCancel,
  onChainSwitched,  // 🆕 新增
}: PaymentConfirmProps) => {
  console.log('💰 PaymentConfirm 组件初始化:');
  console.log('   - nft.chain:', nft.chain);
  console.log('   - currentChainId:', currentChainId);
  console.log('   - walletAddress:', walletAddress);
  
  const [isConfirming, setIsConfirming] = useState(false);
  
  // 🆕 切链相关状态
  const [isSwitching, setIsSwitching] = useState(false);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  // 🆕 链 ID 映射
  const CHAIN_IDS: Record<string, number> = {
    ethereum: 1,
    sepolia: 11155111,
    polygon: 137,
    'polygon-mumbai': 80001,
    base: 8453,
    arbitrum: 42161,
    optimism: 10,
    'hashkey-testnet': 177,  // 🆕 HashKey Chain Testnet
    'hashkey': 77,           // 🆕 HashKey Chain Mainnet
  };

  // 🆕 获取 NFT 所在链的 ID
  const nftChainId = CHAIN_IDS[nft.chain.toLowerCase()] || 0;

  // 🆕 检测是否需要切换链
  const needsSwitchChain = useMemo(() => {
    console.log('🔍 检测链匹配状态:');
    console.log('   - currentChainId:', currentChainId);
    console.log('   - nftChainId:', nftChainId);
    console.log('   - hasSwitched:', hasSwitched);
    
    if (!currentChainId || !nftChainId) {
      console.log('   - 结果: 不需要切链（缺少链ID）');
      return false;
    }
    
    const needsSwitch = currentChainId !== nftChainId && !hasSwitched;
    console.log('   - 结果:', needsSwitch ? '需要切链 ⚠️' : '不需要切链 ✅');
    return needsSwitch;
  }, [currentChainId, nftChainId, hasSwitched]);

  // 🆕 获取链名称显示
  const getChainName = (chainId: number): string => {
    const entry = Object.entries(CHAIN_IDS).find(([_, id]) => id === chainId);
    if (!entry) return `Chain ${chainId}`;
    
    const name = entry[0];
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  // 🆕 处理切换链
  const handleSwitchChain = async () => {
    console.log('🔄 开始切换链:', nft.chain);
    setIsSwitching(true);
    setSwitchError(null);
    
    try {
      // 调用 walletService 切换网络
      await walletService.switchNetwork(nft.chain);
      
      console.log('✅ 切链成功');
      setHasSwitched(true);
      setSwitchError(null);
      
      // 通知父组件刷新钱包信息
      if (onChainSwitched) {
        onChainSwitched();
      }
    } catch (error: any) {
      console.error('❌ 切链失败:', error);
      
      // 根据错误码生成友好的错误提示
      let errorMessage = '切换失败';
      
      if (error.code === 4001) {
        errorMessage = '您拒绝了切换请求，请手动在 MetaMask 中切换网络';
      } else if (error.code === 4902) {
        errorMessage = `该链未添加到您的钱包，请先添加 ${nft.chain} 网络`;
      } else if (error.code === -32002) {
        errorMessage = '切换请求已发送，请在 MetaMask 中确认';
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

        {/* 🆕 链不匹配提示区域 */}
        {needsSwitchChain && (
          <div className="p-6 border-b">
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-amber-900 mb-2">
                    ⚠️ 需要切换网络
                  </h4>
                  <p className="text-sm text-amber-800 mb-4">
                    当前钱包连接的网络与商品所在网络不一致，需要切换后才能完成支付。
                  </p>
                  
                  {/* 链信息对比 */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-1">当前网络</div>
                      <div className="font-semibold text-gray-900">
                        {currentChainId ? getChainName(currentChainId) : '未知'}
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <div className="text-xs text-gray-500 mb-1">商品网络</div>
                      <div className="font-semibold text-blue-600">
                        {nft.chain.charAt(0).toUpperCase() + nft.chain.slice(1)}
                      </div>
                    </div>
                  </div>

                  {/* 切换按钮 */}
                  <button
                    onClick={handleSwitchChain}
                    disabled={isSwitching}
                    className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    {isSwitching ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        正在切换...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-5 h-5" />
                        一键切换到 {nft.chain.charAt(0).toUpperCase() + nft.chain.slice(1)}
                      </>
                    )}
                  </button>

                  {/* 错误提示 */}
                  {switchError && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        {switchError}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ✅ 切换成功提示 */}
        {hasSwitched && (
          <div className="p-6 border-b">
            <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h4 className="font-bold text-green-900 mb-1">
                    ✅ 网络切换成功
                  </h4>
                  <p className="text-sm text-green-800">
                    已切换到 {nft.chain.charAt(0).toUpperCase() + nft.chain.slice(1)} 网络，现在可以继续支付了。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI 链选择推荐（新增） */}
        {chainRecommendation && (
          <div className="p-6 border-b">
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
              <div className="flex gap-3 mb-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-900 mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    AI 智能链选择
                  </h4>
                  <p className="text-sm text-blue-800">
                    {chainRecommendation.reason}
                  </p>
                </div>
              </div>
              
              {/* 评分详情 */}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="bg-white/60 rounded-lg p-2">
                  <div className="text-xs text-gray-600">Gas 评分</div>
                  <div className="text-sm font-semibold text-blue-900">
                    {chainRecommendation.recommended.gasScore}/100
                  </div>
                </div>
                <div className="bg-white/60 rounded-lg p-2">
                  <div className="text-xs text-gray-600">余额评分</div>
                  <div className="text-sm font-semibold text-blue-900">
                    {chainRecommendation.recommended.balanceScore}/100
                  </div>
                </div>
                <div className="bg-white/60 rounded-lg p-2">
                  <div className="text-xs text-gray-600">支持度</div>
                  <div className="text-sm font-semibold text-blue-900">
                    {chainRecommendation.recommended.supportScore}/100
                  </div>
                </div>
                <div className="bg-white/60 rounded-lg p-2">
                  <div className="text-xs text-gray-600">总分</div>
                  <div className="text-sm font-semibold text-blue-900">
                    {chainRecommendation.recommended.totalScore}/100
                  </div>
                </div>
              </div>
              
              {/* 优势和警告 */}
              {chainRecommendation.recommended.reasons.length > 0 && (
                <div className="mt-3 space-y-1">
                  {chainRecommendation.recommended.reasons.slice(0, 3).map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-blue-800">
                      <CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {chainRecommendation.recommended.warnings.length > 0 && (
                <div className="mt-3 space-y-1">
                  {chainRecommendation.recommended.warnings.map((warning, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-amber-700">
                      <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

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
            disabled={isConfirming || needsSwitchChain}  // 🆕 需要切链时禁用
            className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {isConfirming ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                处理中...
              </div>
            ) : needsSwitchChain ? (
              '请先切换网络'  // 🆕 新增提示
            ) : (
              '确认并支付'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
