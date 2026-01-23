import { useState, useEffect } from 'react'; 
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
import { AssetUsage } from './components/AssetUsage';
import { speechService } from './services/speechService';
import { aiService } from './services/aiService';
import { catalogService } from './services/catalogService';
import { smartPlannerService } from './services/smartPlannerService';
import { walletService } from './services/walletService';
import { executorService } from './services/executorService';
import { voiceCommandService } from './services/voiceCommandService';
import { transactionService } from './services/transactionService';
import { chainSelectorService } from './services/chainSelectorService';
import { recoveryService } from './services/recoveryService';
import type { NFT } from './types/nft';
import type { ChainRecommendation } from './services/chainSelectorService';
import type { RecoverySuggestion, RecoveryAction } from './services/recoveryService';
import { RecoverySuggestionPanel } from './components/RecoverySuggestion';
import { History } from 'lucide-react';
import { WakeWordIndicator } from './components/WakeWordIndicator';  // 新增
import { wakeWordService } from './services/wakeWordService';  // 新增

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
  const [chainRecommendation, setChainRecommendation] = useState<ChainRecommendation | null>(null);
  const [recoverySuggestion, setRecoverySuggestion] = useState<RecoverySuggestion | null>(null);
  const [interimVoiceText, setInterimVoiceText] = useState('');  // 🆕 新增：实时语音文本
  const [wakeWordMode, setWakeWordMode] = useState(false);
  const [wakeWordState, setWakeWordState] = useState<'idle' | 'listening' | 'awake' | 'processing'>('idle');

  // 🆕 组件挂载时设置唤醒词状态回调
  useEffect(() => {
    wakeWordService.setOnStateChange(setWakeWordState);
    
    return () => {
      if (wakeWordMode) {
        wakeWordService.stopWakeWordListening();
      }
    };
  }, [wakeWordMode]);
// 🆕 唤醒词保活机制（确保一直在监听）
useEffect(() => {
  if (!wakeWordMode) return;
  
  const keepAlive = setInterval(() => {
    const state = wakeWordService.getState();
    
    // 如果应该监听但停了，恢复它
    if (state.isActive && !state.isAwake) {
      try {
        wakeWordService.resume();
      } catch (error) {
        // 忽略错误
      }
    }
  }, 3000); // 每3秒检查一次
  
  return () => clearInterval(keepAlive);
}, [wakeWordMode]);
  // 🆕 启动唤醒词模式
  const handleStartWakeWord = async () => {
    try {
      if (!wakeWordService.isSupported()) {
        setError('您的浏览器不支持语音识别，请使用 Chrome 浏览器');
        return;
      }

      console.log('🎯 启动唤醒词模式');
      setWakeWordMode(true);

      await wakeWordService.startWakeWordListening(async (command) => {
        console.log('🎤 收到唤醒词命令:', command);
        await handleWakeWordCommand(command);
      });

      console.log('✅ 唤醒词监听已启动');
    } catch (error: any) {
      console.error('❌ 启动唤醒词模式失败:', error);
      setError(error.message || '唤醒词模式启动失败');
      setWakeWordMode(false);
    }
  };
// 🆕 处理唤醒词命令（智能路由版 - 完全修复版）
const handleWakeWordCommand = async (command: string) => {
  const currentMatchedProducts = useAppStore.getState().matchedProducts;
  const currentCurrentState = useAppStore.getState().currentState;
  const currentPaymentPlan = useAppStore.getState().paymentPlan;
  
  console.log('🎯 处理唤醒词命令:', command);
  console.log('   - 当前状态:', currentCurrentState);
  console.log('   - 商品数量:', currentMatchedProducts.length);
  console.log('   - 支付计划存在:', !!currentPaymentPlan);  // ✅ 改为检查 paymentPlan
  
  wakeWordService.pause();
  setInterimVoiceText('');

  try {
    // 🔥 最高优先级：支付确认对话框
    // ✅ 修复：不依赖 showConfirm，改用 currentState 和 currentPaymentPlan
    if (currentPaymentPlan && currentCurrentState === 'payment_planning') {
      console.log('🔥 检测到支付流程，解析支付命令');
      
      // 先解析命令，看是不是确认或取消
      const parsedCommand = voiceCommandService.parseCommand(command);
      const lowerCommand = command.toLowerCase().trim();
      
      // 如果是确认或取消命令，路由到支付确认
      const isConfirmCommand = 
        lowerCommand.includes('确认') || 
        lowerCommand.includes('支付') || 
        lowerCommand.includes('购买') ||
        lowerCommand.includes('付款') ||
        lowerCommand.includes('好的') ||
        lowerCommand.includes('取消') ||
        lowerCommand.includes('返回') ||
        parsedCommand.type === 'confirm';
      
      if (isConfirmCommand) {
        console.log('   → 路由到: 支付确认');
        await processPaymentConfirmation(command);
        return;
      }
    }
    // 优先级2：如果有商品列表，尝试解析为选择命令
    if (currentMatchedProducts.length > 0) {
      console.log('🔥 检测到商品列表存在，先尝试解析为选择命令');
      
      const parsedCommand = voiceCommandService.parseCommand(command);
      console.log('   - 命令解析结果:', {
        type: parsedCommand.type,
        index: parsedCommand.index,
        rawText: parsedCommand.rawText
      });
      
      // 如果解析为选择、取消或返回命令，直接处理
      if (parsedCommand.type === 'select') {
        console.log('   → 确认为选择命令，直接处理');
        await processProductSelection(command);
        return;
      }
      
      if (parsedCommand.type === 'cancel' || parsedCommand.type === 'back') {
        console.log('   → 确认为取消/返回命令');
        reset();
        return;
      }
      
      // 如果是 unknown，也尝试当作选择命令处理
      if (parsedCommand.type === 'unknown') {
        console.log('   → 命令类型未知，但有商品列表，尝试当作选择命令');
        await processProductSelection(command);
        return;
      }
    }

    // 优先级3: 解析命令类型
    const parsedCommand = voiceCommandService.parseCommand(command);
    console.log('   - 命令解析结果:', {
      type: parsedCommand.type,
      index: parsedCommand.index,
      rawText: parsedCommand.rawText
    });

    // 如果是取消/返回命令
    if (parsedCommand.type === 'cancel' || parsedCommand.type === 'back') {
      console.log('   → 路由到: 返回首页');
      reset();
      return;
    }

    // 优先级4: 根据状态路由
    switch (currentCurrentState) {
      case 'welcome':
        console.log('   → 路由到: 购物意图');
        await processShoppingIntent(command);
        break;

      case 'showing_products':
      case 'payment_planning':
        console.log('   → 路由到: 商品选择（兜底）');
        await processProductSelection(command);
        break;

      default:
        console.log('   → 当前状态不支持唤醒词命令');
        setError('当前状态不支持该命令');
    }
  } catch (error: any) {
    console.error('❌ 命令处理失败:', error);
    setError(error.message || '命令处理失败');
  } finally {
    setTimeout(() => {
      // 🔥 直接检查 service 状态而不是依赖闭包
      const serviceState = wakeWordService.getState();
      if (serviceState.isActive) {
        console.log('▶️ 恢复唤醒词监听');
        wakeWordService.resume();
      }
    }, 1500);
  }
};
// 🆕 处理购物意图
const processShoppingIntent = async (text: string) => {
  try {
    // 🔥 从 store 获取最新值，避免闭包问题
    const currentMatchedProducts = useAppStore.getState().matchedProducts;
    const currentCurrentState = useAppStore.getState().currentState;
    
    console.log('🛍️ 处理购物意图:', text);
    console.log('   - 当前商品数量:', currentMatchedProducts.length);
    console.log('   - 当前状态:', currentCurrentState);
    
    // 🔥 关键：如果已经有商品且命令看起来像选择命令，不要清空
    if (currentMatchedProducts.length > 0) {
      const parsedCommand = voiceCommandService.parseCommand(text);
      console.log('   - 命令类型检测:', parsedCommand.type);
      if (parsedCommand.type === 'select' || parsedCommand.type === 'unknown') {
        console.warn('⚠️ 已有商品列表，且命令可能是选择命令，不处理为购物意图');
        setError('请说“选择第一个”、“选择第二个”或“购买第X个”');
        return;
      }
    }
    
    setVoiceInput(text);
    setInterimVoiceText('');

    setState('parsing');
    console.log('🤖 [2/3] 开始解析意图...');
    const intent = await aiService.parseIntent(text);
    console.log('✅ [2/3] 意图解析完成:', intent);
    setParsedIntent(intent);

    console.log('🔍 [3/3] 开始匹配商品...');
    const products = await catalogService.matchProducts(intent);
    console.log('✅ [3/3] 商品匹配完成，数量:', products.length);
    setMatchedProducts(products);

    if (products.length === 0) {
      console.warn('⚠️ 未匹配到任何商品');
      setError('未找到匹配的商品，请重新描述您的需求');
      setState('error');
    } else {
      console.log('✅ 设置状态为: showing_products');
      setState('showing_products');
      
      // 🔥 关键：立即验证状态是否正确设置
     setTimeout(() => {
        const verifyState = useAppStore.getState();
        console.log('🔍 验证状态设置：');
        console.log('   - currentState:', verifyState.currentState);
        console.log('   - matchedProducts.length:', verifyState.matchedProducts.length);
      }, 100);
    }
  } catch (error: any) {
    console.error('❌ 处理购物意图失败:', error);
    setError(error.message || '处理失败，请重试');
    setState('error');
  }
};
// 🆕 处理商品选择
const processProductSelection = async (command: string) => {
  try {
       // 🔥 关键修复：直接从 store 获取最新值，避免闭包问题
    const currentMatchedProducts = useAppStore.getState().matchedProducts;

    console.log('📝 解析选择命令:', command);
    setInterimVoiceText('');
    
    const parsedCommand = voiceCommandService.parseCommand(command);
    console.log('📋 解析结果:', parsedCommand);
    
    if (parsedCommand.type === 'select' && parsedCommand.index) {
      // 选择商品
      if (parsedCommand.index > 0 && parsedCommand.index <= currentMatchedProducts.length) {
        const selectedProduct = currentMatchedProducts[parsedCommand.index - 1];
        console.log('✅ 选择商品:', selectedProduct.name);
        await handleSelectProduct(selectedProduct);
      } else {
        setError(`没有第 ${parsedCommand.index} 个商品，当前共有 ${currentMatchedProducts.length} 个商品`);
      }
    } else if (parsedCommand.type === 'cancel' || parsedCommand.type === 'back') {
      // 取消/返回
      reset();
    } else if (parsedCommand.type === 'unknown') {
      // 🔥 关键修复：不要当作新购物需求
      console.warn('⚠️ 未识别的选择命令:', command);
      setError('请说"选择第一个"、"选择第二个"或"购买第X个"');
    } else {
      setError('当前页面只支持选择商品命令');
    }
  } catch (error: any) {
    console.error('❌ 处理选择命令失败:', error);
    setError(error.message || '命令识别失败');
  }
};
  // 开始语音购物
  const handleStart = async () => {
     // 🆕 如果正在唤醒词模式，暂停它
  if (wakeWordMode) {
    wakeWordService.pause();
  }

    setState('listening');
    setInterimVoiceText('');  // 🆕 清空之前的文本

    try {
      // 检查语音识别支持
      if (!speechService.isSupported()) {
        setError('您的浏览器不支持语音识别，请使用 Chrome 浏览器');
        setState('error');
        return;
      }

      // 🆕 开始语音识别（传入实时回调）
      const text = await speechService.startListening((interimText) => {
        console.log('📢 实时识别:', interimText);
        setInterimVoiceText(interimText);  // 🆕 更新实时文本
      });
      
      console.log('✅ [1/3] 语音识别成功:', text);
       // 🆕 恢复唤醒词监听
  if (wakeWordMode) {
    wakeWordService.resume();
  }

  await processShoppingIntent(text);  // 🆕 使用新函数
    } catch (error: any) {
       console.error('语音识别错误:', error);
  setError(error.message || '语音识别失败，请重试');
  setState('error');
  
  // 🆕 恢复唤醒词监听
  if (wakeWordMode) {
    wakeWordService.resume();
  }
    }
  };
// 🆕 处理支付确认
const processPaymentConfirmation = async (command: string) => {
  try {
    console.log('💳 解析支付命令:', command);
    setInterimVoiceText('');  // 清空语音文本
    
    const lowerCommand = command.toLowerCase().trim();
    
    // 检查是否包含确认关键词
    if (lowerCommand.includes('确认') || 
        lowerCommand.includes('支付') || 
        lowerCommand.includes('购买') ||
        lowerCommand.includes('付款') ||
        lowerCommand.includes('ok') ||
        lowerCommand.includes('好的')) {
      console.log('✅ 确认支付');
      await handleConfirmPayment();
    } 
    // 检查是否包含取消关键词
    else if (lowerCommand.includes('取消') || 
             lowerCommand.includes('返回') ||
             lowerCommand.includes('不要') ||
             lowerCommand.includes('算了')) {
      console.log('❌ 取消支付');
      handleCancelPayment();
    } 
    // 未识别的命令
    else {
      console.log('⚠️ 未识别的支付命令:', command);
      setError('请说"确认支付"或"取消支付"');
    }
  } catch (error: any) {
    console.error('❌ 处理支付确认失败:', error);
    setError(error.message || '命令识别失败');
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
          
          // 🆕 使用恢复服务生成建议
          const suggestion = recoveryService.analyzeError(error, {
            chain: nft.chain,
          });
          
          setRecoverySuggestion(suggestion);
          setError(suggestion.message);
          setState('showing_products');
          return; // 中止流程
        }
      } else {
        console.log('✅ 钱包已连接:', currentWallet.address);
      }
      
      // 步骤 1.5: 智能链选择（新增）
      console.log('🤖 开始智能链选择...');
      const recommendation = await chainSelectorService.selectBestChain(nft, currentWallet);
      setChainRecommendation(recommendation);
      console.log('✅ 链选择完成');
      console.log('   - 推荐链:', recommendation.recommended.chainName);
      console.log('   - 理由:', recommendation.reason);
      console.log('   - 总分:', recommendation.recommended.totalScore);
      
      // 步骤 2: 生成智能支付计划（使用推荐的链）
      console.log('📋 生成智能支付计划...');
      console.log('   - 当前链 ID:', currentWallet.chainId);
      console.log('   - 推荐链 ID:', recommendation.recommended.chainId);
      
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

  // 🆕 如果正在唤醒词模式，暂停它
  if (wakeWordMode) {
    wakeWordService.pause();
  }

  setIsListeningForCommand(true);

  try {
    console.log('🎤 开始监听语音命令...');
    const text = await speechService.startListening();
    console.log('✅ 语音命令识别成功:', text);

    await processProductSelection(text);  // 🆕 使用新函数
  } catch (error: any) {
    console.error('语音命令错误:', error);
    setError(error.message || '语音识别失败');
  } finally {
    setIsListeningForCommand(false);
    
    // 🆕 恢复唤醒词监听
    if (wakeWordMode) {
      wakeWordService.resume();
    }
  }
  };

  // 确认支付
const handleConfirmPayment = async () => {
  // 🔥 关键修复：从 store 获取最新值，避免闭包问题
  const currentPaymentPlan = useAppStore.getState().paymentPlan;
  
  console.log('💰 handleConfirmPayment 被调用');
  console.log('   - paymentPlan 存在:', !!currentPaymentPlan);
  
  if (!currentPaymentPlan) {
    console.error('❌ paymentPlan 不存在，无法执行支付');
    return;
  }

  setShowConfirm(false);
  setState('payment_executing');

  try {
    console.log('🚀 开始执行支付流程');
    console.log('   - 总步骤数:', currentPaymentPlan.steps.length);
    
    let updatedPlan = { ...currentPaymentPlan };  // ← 使用 currentPaymentPlan

    // 执行每个步骤
    for (const step of currentPaymentPlan.steps) {  // ← 使用 currentPaymentPlan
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
              console.log('🔄 切换网络到:', currentPaymentPlan.nft.chain);
              await walletService.switchNetwork(currentPaymentPlan.nft.chain);
              
              // ✅ 关键修复：切换网络后必须刷新钱包信息并验证
              console.log('🔄 刷新钱包信息...');
              const updatedWallet = await walletService.getWalletInfo();
              
              if (!updatedWallet) {
                throw new Error('切换网络后无法获取钱包信息，请重试');
              }
              
              setWallet(updatedWallet);
              console.log('✅ 钱包信息已更新');
              console.log('   - 新链 ID:', updatedWallet.chainId);
              console.log('   - 新链名称:', currentPaymentPlan.targetChainName);
              console.log('   - 新余额:', updatedWallet.balance, 'ETH');
              
              // ✅ 关键验证：确认切换到了正确的链
              if (updatedWallet.chainId !== currentPaymentPlan.targetChainId) {
                throw new Error(
                  `网络切换失败：期望链 ID ${currentPaymentPlan.targetChainId}，实际链 ID ${updatedWallet.chainId}`
                );
              }
              
              console.log('✅ 网络切换验证通过');
              break;

            case 'check-balance':
              const hasEnough = await walletService.checkBalance(
                currentPaymentPlan.nft.price.amount.toString()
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
          
          // 🆕 分析步骤失败原因
          const suggestion = recoveryService.analyzeError(stepError, {
            chain: currentPaymentPlan.nft.chain,
            balance: wallet?.balance,
            required: currentPaymentPlan.nft.price.amount,
          });
          
          setRecoverySuggestion(suggestion);
          
          // 更新步骤状态为失败
          updatedPlan = smartPlannerService.updateStepStatus(
            updatedPlan,
            step.id,
            'failed',
            suggestion.message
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

      // 🆕 使用恢复服务分析错误
      const suggestion = recoveryService.analyzeError(error, {
        chain: currentPaymentPlan?.nft.chain,
        nft: currentPaymentPlan?.nft,
        balance: wallet?.balance,
        required: currentPaymentPlan?.nft.price.amount,
      });
      
      setRecoverySuggestion(suggestion);
      setError(suggestion.message);
      
      const failedResult = {
        success: false,
        error: suggestion.message,
        timestamp: Date.now(),
      };
      setPaymentResult(failedResult);
      
      // 保存失败的交易记录
      if (currentPaymentPlan) {
        transactionService.saveTransaction(failedResult, currentPaymentPlan.nft);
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
     // 🆕 如果是唤醒词模式，重新启动
  if (wakeWordMode) {
    handleStartWakeWord();
  }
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

  // 处理恢复操作
  const handleRecoveryAction = async (action: RecoveryAction) => {
    console.log('🔧 执行恢复操作:', action.type, action.label);
    
    // 🔥 从 store 获取最新值，避免闭包问题
    const state = useAppStore.getState();
    
    switch (action.type) {
      case 'retry':
        // 重试当前操作
        setRecoverySuggestion(null);
        
        if (state.currentState === 'showing_products' && state.matchedProducts.length > 0) {
          // 如果在商品列表页面，让用户重新选择
          setState('showing_products');
        } else if (state.paymentPlan) {
          // 如果在支付流程中，重试支付
          await handleConfirmPayment();
        }
        break;
        
      case 'manual':
        // 打开外部链接（新标签页）
        if (action.url) {
          window.open(action.url, '_blank', 'noopener,noreferrer');
        }
        break;
        
      case 'faucet':
        // 打开水龙头链接
        if (action.url) {
          window.open(action.url, '_blank', 'noopener,noreferrer');
          // 提示用户完成后可以重试
          setTimeout(() => {
            alert('领取测试币后，请点击"重试"继续支付');
          }, 500);
        }
        break;
        
      case 'switch':
        // 切换到其他链（返回商品列表）
        setRecoverySuggestion(null);
        setState('showing_products');
        break;
        
      case 'cancel':
        // 取消/返回首页
        setRecoverySuggestion(null);
        handleBackHome();
        break;
        
      default:
        console.warn('未知的恢复操作类型:', action.type);
    }
  };

  // 🆕 处理链切换成功后的回调
  const handleChainSwitched = async () => {
    console.log('✅ 链切换成功，刷新钱包信息...');
    try {
      // 重新获取钱包信息
      const updatedWallet = await walletService.getWalletInfo();
      if (updatedWallet) {
        setWallet(updatedWallet);
        console.log('✅ 钱包信息已更新');
        console.log('   - 地址:', updatedWallet.address);
        console.log('   - 链 ID:', updatedWallet.chainId);
        console.log('   - 余额:', updatedWallet.balance, 'ETH');
      }
    } catch (error) {
      console.error('刷新钱包信息失败:', error);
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
        return <WelcomeScreen 
    onStart={handleStart} 
    onStartWakeWord={handleStartWakeWord}  // 🆕 添加这个
  />;

      case 'listening':
        return (
          <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
            <VoiceInput
              onResult={setVoiceInput}
              isListening={speechService.getIsListening()}
              interimText={interimVoiceText}  // 🆕 传入实时文本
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

              {/* 🆕 恢复建议（如果有错误） */}
              {recoverySuggestion && (
                <div className="px-8 pb-4">
                  <RecoverySuggestionPanel
                    suggestion={recoverySuggestion}
                    onAction={handleRecoveryAction}
                  />
                </div>
              )}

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
                  currentChainId={wallet?.chainId}  // 🆕 新增
                  chainRecommendation={chainRecommendation || undefined}
                  onConfirm={handleConfirmPayment}
                  onCancel={handleCancelPayment}
                  onChainSwitched={handleChainSwitched}  // 🆕 新增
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
          <AssetUsage result={paymentResult} onBackHome={handleBackHome} />
        ) : null;

      case 'error':
        // 如果是支付错误且有恢复建议
        if (paymentResult && !paymentResult.success && recoverySuggestion) {
          return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center p-8">
              <div className="max-w-2xl w-full">
                {/* 错误标题 */}
                <div className="text-center mb-8">
                  <div className="text-6xl mb-4">😢</div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    支付失败
                  </h2>
                </div>

                {/* 🆕 恢复建议 */}
                <RecoverySuggestionPanel
                  suggestion={recoverySuggestion}
                  onAction={handleRecoveryAction}
                />
              </div>
            </div>
          );
        }

        // 其他错误（有恢复建议）
        if (recoverySuggestion) {
          return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center p-8">
              <div className="max-w-2xl w-full">
                <RecoverySuggestionPanel
                  suggestion={recoverySuggestion}
                  onAction={handleRecoveryAction}
                />
              </div>
            </div>
          );
        }

        // 原有的通用错误显示（无恢复建议）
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
         return <WelcomeScreen 
    onStart={handleStart} 
    onStartWakeWord={handleStartWakeWord}  // 🆕 添加这个
  />;
    }
  };

  return (
  <div className="App">
    {/* 🆕 唤醒词状态指示器 */}
    {wakeWordMode && (
      <WakeWordIndicator
        state={wakeWordState}
        wakeWords={['小智', '语音助手']}
      />
    )}

    {renderContent()}
    
    {/* 历史记录按钮（除了欢迎页面都显示） */}
    {currentState !== 'listening' && (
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
