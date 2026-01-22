import { useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { WelcomeScreen } from './components/WelcomeScreen';
import { VoiceInput } from './components/VoiceInput';
import { AIParsingLoader } from './components/AIParsingLoader';
import { ProductList } from './components/ProductList';
import { PaymentConfirm } from './components/PaymentConfirm';
import { PaymentExecuting } from './components/PaymentExecuting';
import { PaymentSuccess } from './components/PaymentSuccess';
import { PaymentFailed } from './components/PaymentFailed';
import { TransactionHistory } from './components/TransactionHistory';
import { speechService } from './services/speechService';
import { aiService } from './services/aiService';
import { catalogService } from './services/catalogService';
import { smartPlannerService } from './services/smartPlannerService';
import { walletService } from './services/walletService';
import { executorService } from './services/executorService';
import { voiceCommandService } from './services/voiceCommandService';
import { transactionService } from './services/transactionService';
import type { NFT } from './types/nft';
import { History } from 'lucide-react';

function App() {
  const {
    currentState,
    voiceInput,
    parsedIntent,
    matchedProducts,
    wallet,
    paymentPlan,
    paymentResult,
    setState,
    setVoiceInput,
    setParsedIntent,
    setMatchedProducts,
    setSelectedProduct,
    setWallet,
    setPaymentPlan,
    setPaymentResult,
    setError,
    reset,
  } = useAppStore();

  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isListeningForCommand, setIsListeningForCommand] = useState(false);

  // 开始语音购物
  const handleStart = async () => {
    setState('listening');

    try {
      // 检查语音识别支持
      if (!speechService.isSupported()) {
        setError('您的浏览器不支持语音识别，请使用 Chrome 浏览器');
        setState('error');
        return;
      }

      // 开始语音识别
      const text = await speechService.startListening();
      console.log('✅ [1/3] 语音识别成功:', text);
      setVoiceInput(text);

      // 解析意图
      setState('parsing');
      console.log('🤖 [2/3] 开始解析意图...');
      const intent = await aiService.parseIntent(text);
      console.log('✅ [2/3] 意图解析完成:', intent);
      console.log('   - 类型:', intent.type);
      console.log('   - 分类:', intent.category);
      console.log('   - 关键词:', intent.keywords);
      console.log('   - 预算:', intent.budget);
      console.log('   - 链:', intent.chain);
      console.log('   - 置信度:', intent.confidence);
      setParsedIntent(intent);

      // 匹配商品
      console.log('🔍 [3/3] 开始匹配商品...');
      const products = await catalogService.matchProducts(intent);
      console.log('✅ [3/3] 商品匹配完成');
      console.log('   - 匹配数量:', products.length);
      console.log('   - 商品列表:', products.map(p => p.name));
      setMatchedProducts(products);

      if (products.length === 0) {
        console.warn('⚠️ 未匹配到任何商品!');
        console.warn('   - 输入文本:', text);
        console.warn('   - 关键词:', intent.keywords);
        console.warn('   - 建议: 尝试更具体的描述或添加预算');
      }

      setState('showing_products');
    } catch (error: any) {
      console.error('语音识别错误:', error);
      setError(error.message || '语音识别失败，请重试');
      setState('error');
    }
  };

  // 选择商品
  const handleSelectProduct = async (nft: NFT) => {
    console.log('🛍️ 开始选择商品:', nft.name);
    setSelectedProduct(nft);
    setState('payment_planning');

    try {
      // 步骤 1: 首先连接钱包（如果还未连接）
      console.log('🔗 检查钱包连接状态...');
      let currentWallet = wallet;
      
      if (!currentWallet) {
        console.log('   - 钱包未连接，开始连接...');
        try {
          currentWallet = await walletService.connect();
          setWallet(currentWallet);
          console.log('✅ 钱包连接成功');
          console.log('   - 地址:', currentWallet.address);
          console.log('   - 链 ID:', currentWallet.chainId);
          console.log('   - 余额:', currentWallet.balance, 'ETH');
        } catch (error: any) {
          console.error('❌ 钱包连接失败:', error);
          
          // 如果是用户拒绝连接
          if (error.code === 4001 || error.message.includes('User rejected')) {
            setError('您拒绝了钱包连接请求，请重新尝试');
          } else if (error.message.includes('安装 MetaMask')) {
            setError('请先安装 MetaMask 钱包插件');
          } else {
            setError(error.message || '连接钱包失败，请重试');
          }
          
          setState('showing_products');
          return; // 中止流程
        }
      } else {
        console.log('✅ 钱包已连接:', currentWallet.address);
      }
      
      // 步骤 2: 生成智能支付计划（带钱包信息）
      console.log('📋 生成智能支付计划...');
      console.log('   - 当前链 ID:', currentWallet.chainId);
      
      const plan = await smartPlannerService.generatePlan(nft, currentWallet.chainId);
      console.log('✅ 智能支付计划生成完成:', plan);
      console.log('   - 总步骤数:', plan.steps.length);
      console.log('   - 需要切链:', plan.steps.some(s => s.id === 'switch-network'));
      
      setPaymentPlan(plan);

      // 步骤 3: 显示确认对话框
      console.log('💬 显示确认对话框');
      setShowConfirm(true);
      
    } catch (error: any) {
      console.error('支付准备错误:', error);
      setError(error.message || '支付准备失败');
      setState('error');
    }
  };

  // 语音命令选择商品
  const handleVoiceCommand = async () => {
    if (!speechService.isSupported()) {
      setError('您的浏览器不支持语音识别');
      return;
    }

    setIsListeningForCommand(true);

    try {
      console.log('🎤 开始监听语音命令...');
      const text = await speechService.startListening();
      console.log('✅ 语音命令识别成功:', text);

      // 解析命令
      const command = voiceCommandService.parseCommand(text);
      console.log('📝 解析结果:', command);

      if (command.type === 'select' && command.index) {
        // 检查索引是否有效
        if (command.index > 0 && command.index <= matchedProducts.length) {
          const selectedProduct = matchedProducts[command.index - 1];
          console.log('✅ 选择商品:', selectedProduct.name);
          await handleSelectProduct(selectedProduct);
        } else {
          setError(`没有第 ${command.index} 个商品，当前共有 ${matchedProducts.length} 个商品`);
        }
      } else if (command.type === 'cancel' || command.type === 'back') {
        // 返回首页或上一步
        reset();
      } else {
        setError('未识别的命令，请说"选择第一个"或"购买第二个"等');
      }
    } catch (error: any) {
      console.error('语音命令错误:', error);
      setError(error.message || '语音识别失败');
    } finally {
      setIsListeningForCommand(false);
    }
  };

  // 确认支付
  const handleConfirmPayment = async () => {
    if (!paymentPlan) return;

    setShowConfirm(false);
    setState('payment_executing');

    try {
      console.log('🚀 开始执行支付流程');
      console.log('   - 总步骤数:', paymentPlan.steps.length);
      
      let updatedPlan = { ...paymentPlan };

      // 执行每个步骤
      for (const step of paymentPlan.steps) {
        console.log(`
🔹 步骤: ${step.name}`);
        setCurrentStepId(step.id);
        
        // 更新步骤状态为处理中
        updatedPlan = smartPlannerService.updateStepStatus(
          updatedPlan,
          step.id,
          'processing'
        );
        setPaymentPlan(updatedPlan);

        try {
          // 根据步骤类型执行不同操作
          switch (step.id) {
            case 'switch-network':
              await walletService.switchNetwork(paymentPlan.nft.chain);
              // 重新获取钱包信息（链已更改）
              const updatedWallet = await walletService.getWalletInfo();
              if (updatedWallet) setWallet(updatedWallet);
              break;

            case 'check-balance':
              const hasEnough = await walletService.checkBalance(
                paymentPlan.nft.price.amount.toString()
              );
              if (!hasEnough) {
                throw new Error('账户余额不足');
              }
              break;

            case 'approve':
              // ERC20 授权（简化处理）
              console.log('   - 授权代币:', step.metadata?.token);
              await new Promise((resolve) => setTimeout(resolve, 1000));
              break;

            case 'execute-purchase':
              // 执行购买
              const result = await executorService.executePayment(updatedPlan);
              if (!result.success) {
                throw new Error(result.error || '支付执行失败');
              }
              setPaymentResult(result);
              break;

            default:
              console.warn('未知步骤类型:', step.id);
          }

          // 更新步骤状态为完成
          updatedPlan = smartPlannerService.updateStepStatus(
            updatedPlan,
            step.id,
            'completed'
          );
          setPaymentPlan(updatedPlan);
          console.log('✅ 步骤完成:', step.name);

        } catch (stepError: any) {
          console.error(`❌ 步骤失败: ${step.name}`, stepError);
          
          // 更新步骤状态为失败
          updatedPlan = smartPlannerService.updateStepStatus(
            updatedPlan,
            step.id,
            'failed',
            stepError.message
          );
          setPaymentPlan(updatedPlan);
          
          throw stepError; // 重新抛出错误
        }
      }

      // 所有步骤完成
      console.log('🎉 支付流程完成');
      
      // 保存交易记录
      if (paymentResult && paymentResult.nft) {
        transactionService.saveTransaction(paymentResult, paymentResult.nft);
      }
      
      setState('success');

    } catch (error: any) {
      console.error('支付执行错误:', error);

      setError(error.message || '支付失败');
      const failedResult = {
        success: false,
        error: error.message || '支付失败',
        timestamp: Date.now(),
      };
      setPaymentResult(failedResult);
      
      // 保存失败的交易记录
      if (paymentPlan) {
        transactionService.saveTransaction(failedResult, paymentPlan.nft);
      }
      
      setState('error');
    }
  };

  // 取消支付
  const handleCancelPayment = () => {
    setShowConfirm(false);
    setState('showing_products');
  };

  // 返回首页
  const handleBackHome = () => {
    reset();
    setCurrentStepId(null);
    setShowConfirm(false);
  };

  // 重试支付
  const handleRetry = () => {
    if (paymentPlan) {
      setShowConfirm(true);
      setState('payment_planning');
    } else {
      setState('showing_products');
    }
  };

  // 获取链 ID
  const getChainId = (chain: string): number => {
    const chainIds: Record<string, number> = {
      ethereum: 1,
      sepolia: 11155111,
      polygon: 137,
      base: 8453,
      arbitrum: 42161,
    };
    return chainIds[chain] || 1;
  };

  // 渲染不同状态的界面
  const renderContent = () => {
    switch (currentState) {
      case 'welcome':
        return <WelcomeScreen onStart={handleStart} />;

      case 'listening':
        return (
          <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
            <VoiceInput
              onResult={setVoiceInput}
              isListening={speechService.getIsListening()}
            />
          </div>
        );

      case 'parsing':
        return (
          <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
            <AIParsingLoader text={voiceInput} />
          </div>
        );

      case 'showing_products':
      case 'payment_planning':
        return (
          <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="max-w-7xl mx-auto">
              {/* 显示用户的原始输入 */}
              <div className="p-8 pb-0">
                <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
                  <p className="text-gray-600 mb-2">您说的是:</p>
                  <p className="text-xl font-semibold text-gray-800 italic">
                    "{voiceInput}"
                  </p>
                  {parsedIntent && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {parsedIntent.keywords.map((keyword, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                        >
                          {keyword}
                        </span>
                      ))}
                      {parsedIntent.budget && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                          预算: {parsedIntent.budget.amount}{' '}
                          {parsedIntent.budget.currency}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <ProductList
                products={matchedProducts}
                onSelect={handleSelectProduct}
                onVoiceCommand={handleVoiceCommand}
                isListeningForCommand={isListeningForCommand}
              />

              {/* 支付确认对话框 */}
              {showConfirm && paymentPlan && (
                <PaymentConfirm
                  nft={paymentPlan.nft}
                  plan={paymentPlan}
                  walletAddress={wallet?.address}
                  onConfirm={handleConfirmPayment}
                  onCancel={handleCancelPayment}
                />
              )}
            </div>
          </div>
        );

      case 'payment_executing':
        return paymentPlan ? (
          <PaymentExecuting
            plan={paymentPlan}
            currentStepId={currentStepId}
          />
        ) : null;

      case 'success':
        return paymentResult && paymentResult.success ? (
          <PaymentSuccess result={paymentResult} onBackHome={handleBackHome} />
        ) : null;

      case 'error':
        // 如果是支付错误，显示专门的支付失败页面
        if (paymentResult && !paymentResult.success) {
          return (
            <PaymentFailed
              error={paymentResult.error || '支付失败'}
              onRetry={handleRetry}
              onBackHome={handleBackHome}
            />
          );
        }

        // 其他错误显示通用错误页面
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-50">
            <div className="text-center p-8 max-w-md">
              <div className="text-6xl mb-4">😢</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">出错了</h2>
              <p className="text-gray-600 mb-6">
                {useAppStore.getState().error || '发生了未知错误'}
              </p>
              <button
                onClick={handleBackHome}
                className="px-6 py-3 bg-purple-500 text-white rounded-xl font-semibold hover:bg-purple-600 transition-colors"
              >
                返回首页
              </button>
            </div>
          </div>
        );

      default:
        return <WelcomeScreen onStart={handleStart} />;
    }
  };

  return (
    <div className="App">
      {renderContent()}
      
      {/* 历史记录按钮（除了欢迎页面都显示） */}
      {currentState !== 'welcome' && currentState !== 'listening' && (
        <button
          onClick={() => setShowHistory(true)}
          className="fixed bottom-8 right-8 p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 z-40"
          title="查看交易历史"
        >
          <History className="w-6 h-6" />
        </button>
      )}
      
      {/* 交易历史弹窗 */}
      {showHistory && (
        <TransactionHistory onClose={() => setShowHistory(false)} />
      )}
    </div>
  );
}

export default App;
