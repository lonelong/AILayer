# 🎤 唤醒词 + 持续监听模式实现指南

## 📅 实现日期
2026年1月23日

## ✅ 已完成的工作

### 1. 创建唤醒词服务
**文件**: `/Volumes/ZHITAI_7100/web-dome/AILayer/src/services/wakeWordService.ts`

**功能**:
- ✅ 后台持续监听唤醒词（"小智"、"语音助手"等）
- ✅ 检测到唤醒词后，进入 8 秒持续监听模式
- ✅ 2 秒静默后自动结束当前命令
- ✅ 支持状态回调（idle/listening/awake/processing）
- ✅ 自动重启机制，确保持续监听
- ✅ 支持暂停/恢复（用于传统点击模式时）

**核心逻辑**:
```
1. 用户说"小智" → 系统唤醒 → 进入命令监听模式（8秒）
2. 用户说出命令 → 识别完成 → 处理命令 → 返回监听唤醒词状态
3. 如果 2 秒内无声音 → 自动返回监听唤醒词状态
```

###  2. 创建唤醒状态指示器组件
**文件**: `/Volumes/ZHITAI_7100/web-dome/AILayer/src/components/WakeWordIndicator.tsx`

**功能**:
- ✅ 顶部浮动显示当前状态
- ✅ 不同状态显示不同颜色和图标
  - 🔵 listening: 蓝色 + 脉冲动画
  - 🟢 awake: 绿色 + 跳动动画
  - 🟣 processing: 紫色 + 旋转动画
- ✅ 波形指示器显示音频活动
- ✅ idle 状态自动隐藏

### 3. 更新 WelcomeScreen 组件
**文件**: `/Volumes/ZHITAI_7100/web-dome/AILayer/src/components/WelcomeScreen.tsx`

**新增内容**:
- ✅ 添加"唤醒词模式"按钮（渐变紫粉色，带"推荐"标签）
- ✅ 保留"点击说话"传统按钮
- ✅ 添加使用说明和示例
- ✅ 响应式布局支持

## 🚧 需要手动完成的工作

### 更新 App.tsx 文件

由于 App.tsx 文件较大且包含复杂的状态管理，需要手动集成唤醒词功能。

#### 步骤 1: 添加导入

在文件顶部添加：

\`\`\`typescript
import { WakeWordIndicator } from './components/WakeWordIndicator';  // 新增
import { wakeWordService } from './services/wakeWordService';  // 新增
\`\`\`

#### 步骤 2: 添加状态

在 `App()` 函数的 state 声明部分添加：

\`\`\`typescript
// 唤醒词相关状态
const [wakeWordMode, setWakeWordMode] = useState(false);  // 是否启用唤醒词模式
const [wakeWordState, setWakeWordState] = useState<'idle' | 'listening' | 'awake' | 'processing'>('idle');
\`\`\`

#### 步骤 3: 添加 useEffect

在现有 useEffect 之后添加：

\`\`\`typescript
// 组件挂载时设置唤醒词状态回调
useEffect(() => {
  wakeWordService.setOnStateChange(setWakeWordState);
  
  // 组件卸载时停止唤醒词监听
  return () => {
    if (wakeWordMode) {
      wakeWordService.stopWakeWordListening();
    }
  };
}, [wakeWordMode]);
\`\`\`

#### 步骤 4: 添加处理函数

在现有函数之后添加这些新函数：

\`\`\`typescript
// 启动唤醒词模式
const handleStartWakeWord = async () => {
  try {
    if (!wakeWordService.isSupported()) {
      setError('您的浏览器不支持语音识别，请使用 Chrome 浏览器');
      return;
    }

    console.log('🎯 启动唤醒词模式');
    setWakeWordMode(true);

    // 启动唤醒词监听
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

// 处理唤醒词命令
const handleWakeWordCommand = async (command: string) => {
  console.log('🎯 处理唤醒词命令:', command);

  // 根据当前状态决定如何处理命令
  switch (currentState) {
    case 'welcome':
      // 欢迎页面：作为购物需求处理
      await processShoppingIntent(command);
      break;

    case 'showing_products':
    case 'payment_planning':
      // 商品列表页面：尝试解析为选择命令
      await processProductSelection(command);
      break;

    default:
      console.log('当前状态不支持唤醒词命令:', currentState);
  }
};

// 处理购物意图
const processShoppingIntent = async (text: string) => {
  try {
    console.log('🛍️ 处理购物意图:', text);
    setVoiceInput(text);
    setInterimVoiceText('');

    // 解析意图
    setState('parsing');
    const intent = await aiService.parseIntent(text);
    setParsedIntent(intent);

    // 匹配商品
    const products = await catalogService.matchProducts(intent);
    setMatchedProducts(products);

    if (products.length === 0) {
      setError('未找到匹配的商品，请重新描述您的需求');
      setState('error');
    } else {
      setState('showing_products');
    }
  } catch (error: any) {
    setError(error.message || '处理失败，请重试');
    setState('error');
  }
};

// 处理商品选择
const processProductSelection = async (command: string) => {
  try {
    const parsedCommand = voiceCommandService.parseCommand(command);
    
    if (parsedCommand.type === 'select' && parsedCommand.index) {
      if (parsedCommand.index > 0 && parsedCommand.index <= matchedProducts.length) {
        const selectedProduct = matchedProducts[parsedCommand.index - 1];
        await handleSelectProduct(selectedProduct);
      } else {
        setError(\`没有第 \${parsedCommand.index} 个商品\`);
      }
    } else if (parsedCommand.type === 'cancel' || parsedCommand.type === 'back') {
      reset();
    } else {
      // 如果不是选择命令，可能是新的购物需求
      await processShoppingIntent(command);
    }
  } catch (error: any) {
    setError(error.message || '命令识别失败');
  }
};
\`\`\`

#### 步骤 5: 修改 renderContent 函数

在 `renderContent` 函数的 welcome case 中：

\`\`\`typescript
case 'welcome':
  return <WelcomeScreen 
    onStart={handleStart} 
    onStartWakeWord={handleStartWakeWord}  // 添加这一行
  />;
\`\`\`

#### 步骤 6: 添加唤醒词指示器

在 `return` 语句中，在 `<div className="App">` 之后添加：

\`\`\`typescript
return (
  <div className="App">
    {/* 唤醒词状态指示器 */}
    {wakeWordMode && (
      <WakeWordIndicator
        state={wakeWordState}
        wakeWords={['小智', '语音助手']}
      />
    )}

    {renderContent()}
    
    {/* 现有的历史记录按钮... */}
  </div>
);
\`\`\`

#### 步骤 7: 在传统模式中暂停/恢复唤醒词

修改 `handleStart` 函数，在开始时暂停唤醒词：

\`\`\`typescript
const handleStart = async () => {
  // 如果正在唤醒词模式，暂停它
  if (wakeWordMode) {
    wakeWordService.pause();
  }

  setState('listening');
  // ... 现有代码 ...

  try {
    const text = await speechService.startListening((interimText) => {
      setInterimVoiceText(interimText);
    });
    
    // 恢复唤醒词监听
    if (wakeWordMode) {
      wakeWordService.resume();
    }

    await processShoppingIntent(text);
  } catch (error: any) {
    // ... 错误处理 ...
    
    // 恢复唤醒词监听
    if (wakeWordMode) {
      wakeWordService.resume();
    }
  }
};
\`\`\`

同样修改 `handleVoiceCommand` 函数。

#### 步骤 8: 修改 handleBackHome

确保返回首页时重启唤醒词模式：

\`\`\`typescript
const handleBackHome = () => {
  reset();
  setCurrentStepId(null);
  setShowConfirm(false);
  
  // 如果是唤醒词模式，重新启动
  if (wakeWordMode) {
    handleStartWakeWord();
  }
};
\`\`\`

## 🎯 使用方式

### 1. 唤醒词模式（推荐）

**启动**: 在欢迎页面点击"唤醒词模式"按钮

**使用示例**:
- "小智，我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
- "小智，选择第一个"
- "小智，确认支付"

**状态指示**:
- 🔵 蓝色脉冲：正在监听唤醒词
- 🟢 绿色跳动：已唤醒，等待命令（8秒内）
- 🟣 紫色旋转：正在处理命令

**特点**:
- ✅ 无需点击，随时可以说话
- ✅ 8秒内持续监听
- ✅ 2秒静默自动结束
- ✅ 支持全流程语音交互

### 2. 传统点击模式

**启动**: 在欢迎页面点击"点击说话"按钮

**使用方式**:
- 点击麦克风
- 说出需求
- 等待识别完成

## 📝 技术要点

### 1. 唤醒词检测逻辑

\`\`\`typescript
// 状态 1: 未唤醒，检测唤醒词
if (!this.isAwake) {
  const foundWakeWord = this.config.wakeWords.find(word => 
    currentText.includes(word)
  );

  if (foundWakeWord) {
    this.isAwake = true;
    // 移除唤醒词，保留后面的命令
    const commandText = currentText.replace(foundWakeWord, '').trim();
    
    if (commandText && isFinal) {
      // 唤醒词后直接有命令，立即处理
      this.processCommand(commandText);
    } else {
      // 设置 8 秒超时
      this.setAwakeTimeout();
    }
  }
}
\`\`\`

### 2. 自动重启机制

\`\`\`typescript
this.recognition.onend = () => {
  if (this.isActive && this.config.continuous) {
    // 100ms 后自动重启
    setTimeout(() => {
      if (this.isActive && this.recognition) {
        this.recognition.start();
      }
    }, 100);
  }
};
\`\`\`

### 3. 状态管理

\`\`\`
idle → listening → awake → processing → listening
  ↑                                           ↓
  └───────────────────────────────────────────┘
\`\`\`

## 🎨 UI/UX 设计

### 1. 欢迎页面布局

```
┌─────────────────────────────────────┐
│                                     │
│          Voice Web3 Pay             │
│      AI 驱动的 Web3 语音购物平台     │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 零学习成本                  │   │
│  │ 语音交互，无需了解钱包...    │   │
│  └─────────────────────────────┘   │
│                                     │
│  [唤醒词模式 💜]  [点击说话 ⚪]     │
│                                     │
│  💡 唤醒词模式：说"小智"唤醒       │
│  例如："小智，我想买..."           │
│                                     │
└─────────────────────────────────────┘
```

### 2. 唤醒状态指示器

```
页面顶部中央:
┌──────────────────────────────────┐
│  🔵  正在监听唤醒词（小智）  ~~~  │
└──────────────────────────────────┘

唤醒后:
┌──────────────────────────────────┐
│  🟢  已唤醒，请说出指令  ~~~      │
│      8 秒内自动结束               │
└──────────────────────────────────┘
```

## 🔍 测试清单

- [ ] 在欢迎页面点击"唤醒词模式"按钮
- [ ] 顶部出现蓝色状态指示器
- [ ] 说"小智"，指示器变为绿色
- [ ] 说出购物需求，系统正确识别并显示商品
- [ ] 在商品列表说"小智，选择第一个"
- [ ] 在支付确认页说"小智，确认支付"
- [ ] 测试 2 秒静默自动结束
- [ ] 测试 8 秒超时自动结束
- [ ] 测试传统点击模式不影响唤醒词
- [ ] 测试返回首页后唤醒词继续工作

## ⚙️ 配置项

可以在 `wakeWordService.ts` 中修改配置：

\`\`\`typescript
this.config = {
  wakeWords: ['小智', '语音助手', '小助手', '嘿语音'],  // 唤醒词列表
  listenDuration: 8000,  // 唤醒后监听时长（毫秒）
  silenceTimeout: 2000,  // 静默超时（毫秒）
  continuous: true,      // 是否持续监听
};
\`\`\`

## 🐛 故障排除

### 问题 1: 唤醒词无响应
**解决方案**:
- 检查浏览器是否为 Chrome
- 检查麦克风权限是否授予
- 检查控制台是否有错误日志
- 尝试更清晰地说唤醒词

### 问题 2: 一直在监听状态
**解决方案**:
- 检查是否有 no-speech 错误
- 检查网络连接
- 刷新页面重新启动

### 问题 3: 识别不准确
**解决方案**:
- 在安静环境中测试
- 调整麦克风音量
- 说话清晰、速度适中
- 尝试使用不同的唤醒词

## 🚀 下一步优化建议

1. **多语言支持**: 添加英文唤醒词 "Hey AI"
2. **自定义唤醒词**: 让用户设置个性化唤醒词
3. **音效反馈**: 唤醒时播放提示音
4. **语音合成**: 系统用语音回复用户
5. **离线唤醒**: 使用本地模型实现离线唤醒词检测
6. **多轮对话**: 支持上下文关联的多轮对话

## 📚 相关文档

- [Web Speech API 文档](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Chrome 语音识别最佳实践](https://developers.google.com/web/updates/2013/01/Voice-Driven-Web-Apps-Introduction-to-the-Web-Speech-API)

## ✅ 完成标志

实现成功的标志：

1. ✅ 顶部出现唤醒状态指示器
2. ✅ 说"小智"后系统响应
3. ✅ 可以全流程使用语音完成购物
4. ✅ 唤醒词和点击模式可以无缝切换
5. ✅ 控制台日志清晰显示各个阶段

---

**实现者**: Claude AI
**日期**: 2026-01-23
**版本**: 1.0.0
