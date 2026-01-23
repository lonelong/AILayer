# App.tsx 完整更新代码

由于 App.tsx 文件较大（约 700 行），这里提供关键的修改部分。您需要：

1. 打开 `/Volumes/ZHITAI_7100/web-dome/AILayer/src/App.tsx`
2. 按照下面的说明进行修改

## 修改步骤

### 步骤 1: 更新导入（文件顶部）

在现有导入后添加：

\`\`\`typescript
import { WakeWordIndicator } from './components/WakeWordIndicator';  // 新增
import { wakeWordService } from './services/wakeWordService';  // 新增
\`\`\`

### 步骤 2: 添加状态变量

在 \`function App()\` 中，在现有 useState 声明后添加：

\`\`\`typescript
// 在 const [interimVoiceText, setInterimVoiceText] = useState(''); 之后添加：

// 🆕 唤醒词相关状态
const [wakeWordMode, setWakeWordMode] = useState(false);
const [wakeWordState, setWakeWordState] = useState<'idle' | 'listening' | 'awake' | 'processing'>('idle');
\`\`\`

### 步骤 3: 添加 useEffect

在现有代码中添加这个 useEffect（放在函数定义部分）：

\`\`\`typescript
// 组件挂载时设置唤醒词状态回调
useEffect(() => {
  wakeWordService.setOnStateChange(setWakeWordState);
  
  return () => {
    if (wakeWordMode) {
      wakeWordService.stopWakeWordListening();
    }
  };
}, [wakeWordMode]);
\`\`\`

### 步骤 4: 添加新函数

在 \`handleStart\` 函数之前添加这些新函数：

\`\`\`typescript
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

// 🆕 处理唤醒词命令
const handleWakeWordCommand = async (command: string) => {
  console.log('🎯 处理唤醒词命令:', command);

  switch (currentState) {
    case 'welcome':
      await processShoppingIntent(command);
      break;

    case 'showing_products':
    case 'payment_planning':
      await processProductSelection(command);
      break;

    default:
      console.log('当前状态不支持唤醒词命令:', currentState);
  }
};

// 🆕 处理购物意图
const processShoppingIntent = async (text: string) => {
  try {
    console.log('🛍️ 处理购物意图:', text);
    setVoiceInput(text);
    setInterimVoiceText('');

    setState('parsing');
    console.log('🤖 [2/3] 开始解析意图...');
    const intent = await aiService.parseIntent(text);
    console.log('✅ [2/3] 意图解析完成:', intent);
    setParsedIntent(intent);

    console.log('🔍 [3/3] 开始匹配商品...');
    const products = await catalogService.matchProducts(intent);
    console.log('✅ [3/3] 商品匹配完成');
    setMatchedProducts(products);

    if (products.length === 0) {
      console.warn('⚠️ 未匹配到任何商品');
      setError('未找到匹配的商品，请重新描述您的需求');
      setState('error');
    } else {
      setState('showing_products');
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
    console.log('📝 解析选择命令:', command);
    const parsedCommand = voiceCommandService.parseCommand(command);
    
    if (parsedCommand.type === 'select' && parsedCommand.index) {
      if (parsedCommand.index > 0 && parsedCommand.index <= matchedProducts.length) {
        const selectedProduct = matchedProducts[parsedCommand.index - 1];
        console.log('✅ 选择商品:', selectedProduct.name);
        await handleSelectProduct(selectedProduct);
      } else {
        setError(\`没有第 \${parsedCommand.index} 个商品，当前共有 \${matchedProducts.length} 个商品\`);
      }
    } else if (parsedCommand.type === 'cancel' || parsedCommand.type === 'back') {
      reset();
    } else {
      // 如果不是选择命令，可能是新的购物需求
      await processShoppingIntent(command);
    }
  } catch (error: any) {
    console.error('❌ 处理选择命令失败:', error);
    setError(error.message || '命令识别失败');
  }
};
\`\`\`

### 步骤 5: 修改 handleStart 函数

找到 \`const handleStart = async () => {\` 并在开头添加：

\`\`\`typescript
const handleStart = async () => {
  // 🆕 如果正在唤醒词模式，暂停它
  if (wakeWordMode) {
    wakeWordService.pause();
  }

  setState('listening');
  // ... 现有代码保持不变 ...
\`\`\`

在 \`handleStart\` 的 try 块成功结束时，添加恢复逻辑：

\`\`\`typescript
try {
  const text = await speechService.startListening((interimText) => {
    console.log('📢 实时识别:', interimText);
    setInterimVoiceText(interimText);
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
\`\`\`

### 步骤 6: 修改 handleBackHome 函数

找到 \`const handleBackHome = () => {\` 并在最后添加：

\`\`\`typescript
const handleBackHome = () => {
  reset();
  setCurrentStepId(null);
  setShowConfirm(false);
  
  // 🆕 如果是唤醒词模式，重新启动
  if (wakeWordMode) {
    handleStartWakeWord();
  }
};
\`\`\`

### 步骤 7: 修改 renderContent 中的 welcome case

找到：

\`\`\`typescript
case 'welcome':
  return <WelcomeScreen onStart={handleStart} />;
\`\`\`

改为：

\`\`\`typescript
case 'welcome':
  return <WelcomeScreen 
    onStart={handleStart} 
    onStartWakeWord={handleStartWakeWord}  // 🆕 添加这个
  />;
\`\`\`

在 default case 也做同样修改：

\`\`\`typescript
default:
  return <WelcomeScreen 
    onStart={handleStart} 
    onStartWakeWord={handleStartWakeWord}  // 🆕 添加这个
  />;
\`\`\`

### 步骤 8: 添加唤醒词指示器

找到 \`return (\` 语句（在 App 函数的最后），修改为：

\`\`\`typescript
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
\`\`\`

### 步骤 9: （可选）修改 handleVoiceCommand

如果您想让商品列表页的语音命令也支持唤醒词暂停/恢复，可以修改 \`handleVoiceCommand\` 函数：

\`\`\`typescript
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
\`\`\`

## 完成！

完成上述修改后，保存文件并刷新浏览器。您应该能看到：

1. ✅ 欢迎页面有两个按钮："唤醒词模式"和"点击说话"
2. ✅ 点击"唤醒词模式"后，顶部出现蓝色状态指示器
3. ✅ 说"小智"后，指示器变绿色
4. ✅ 说出购物需求，系统响应并显示商品
5. ✅ 在商品列表说"小智，选择第一个"可以选择商品

## 验证测试

测试以下场景：

```
场景 1: 基本唤醒词购物流程
1. 点击"唤醒词模式"
2. 说："小智，我想买一张演唱会门票，预算 0.05 个以太坊"
3. 等待商品显示
4. 说："小智，选择第一个"
5. 等待支付确认页面

场景 2: 唤醒词后直接命令
1. 说："小智我想买周杰伦的门票"（中间不停顿）
2. 系统应该立即识别并处理

场景 3: 唤醒词超时
1. 说："小智"
2. 等待 8 秒
3. 指示器应该从绿色变回蓝色

场景 4: 传统模式不影响唤醒词
1. 在唤醒词模式下，点击"传统按钮"操作
2. 完成后，唤醒词应该继续工作
```

## 故障排除

如果遇到问题，检查：

1. 浏览器控制台是否有错误
2. 麦克风权限是否授予
3. 是否使用 Chrome 浏览器
4. 网络连接是否正常

查看 `WAKE_WORD_IMPLEMENTATION_GUIDE.md` 获取完整文档。
