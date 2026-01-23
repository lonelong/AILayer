# 失败恢复服务集成 - 快速实施指南

## 🎯 目标
将已实现的 `recoveryService` 集成到主应用中，提供智能错误恢复建议。

## ⏱️ 预计时间: 3-4 小时

---

## 步骤 1: 创建恢复建议 UI 组件 (45 分钟)

### 文件: `src/components/RecoverySuggestion.tsx`

```typescript
import type { RecoverySuggestion, RecoveryAction } from '@/services/recoveryService';
import { AlertCircle, Info, CheckCircle, ExternalLink } from 'lucide-react';

interface Props {
  suggestion: RecoverySuggestion;
  onAction: (action: RecoveryAction) => void;
}

export const RecoverySuggestionPanel = ({ suggestion, onAction }: Props) => {
  // 根据严重程度选择颜色
  const colorClasses = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      title: 'text-red-900',
      text: 'text-red-800',
      primaryBtn: 'bg-red-500 hover:bg-red-600',
      secondaryBtn: 'border-red-300 text-red-700 hover:bg-red-50',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: 'text-amber-600',
      title: 'text-amber-900',
      text: 'text-amber-800',
      primaryBtn: 'bg-amber-500 hover:bg-amber-600',
      secondaryBtn: 'border-amber-300 text-amber-700 hover:bg-amber-50',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      title: 'text-blue-900',
      text: 'text-blue-800',
      primaryBtn: 'bg-blue-500 hover:bg-blue-600',
      secondaryBtn: 'border-blue-300 text-blue-700 hover:bg-blue-50',
    },
  };

  const colors = colorClasses[suggestion.severity];

  return (
    <div className={`${colors.bg} border ${colors.border} rounded-2xl p-6 shadow-lg`}>
      <div className="flex gap-4">
        {/* 图标 */}
        <div className="flex-shrink-0">
          <div className={`w-12 h-12 ${colors.bg} rounded-full flex items-center justify-center`}>
            <AlertCircle className={`w-7 h-7 ${colors.icon}`} />
          </div>
        </div>

        {/* 内容 */}
        <div className="flex-1">
          {/* 标题 */}
          <h3 className={`text-xl font-bold ${colors.title} mb-2`}>
            {suggestion.title}
          </h3>

          {/* 消息 */}
          <p className={`${colors.text} mb-6 leading-relaxed`}>
            {suggestion.message}
          </p>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-3 mb-4">
            {suggestion.actions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => onAction(action)}
                className={`
                  px-5 py-2.5 rounded-xl font-semibold transition-all
                  flex items-center gap-2
                  ${action.primary 
                    ? `${colors.primaryBtn} text-white shadow-md hover:shadow-lg` 
                    : `bg-white ${colors.secondaryBtn} border-2`
                  }
                `}
              >
                {action.label}
                {action.url && <ExternalLink className="w-4 h-4" />}
              </button>
            ))}
          </div>

          {/* 操作说明 */}
          {suggestion.actions.some(a => a.description) && (
            <div className="space-y-2 pt-4 border-t border-current/10">
              <p className={`text-sm font-semibold ${colors.title} mb-3`}>
                📋 详细步骤:
              </p>
              {suggestion.actions
                .filter(a => a.description)
                .map((action, idx) => (
                  <div key={idx} className="flex gap-3 text-sm">
                    <CheckCircle className={`w-5 h-5 ${colors.icon} flex-shrink-0 mt-0.5`} />
                    <div>
                      <span className="font-semibold">{action.label}:</span>{' '}
                      <span className={colors.text}>{action.description}</span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

## 步骤 2: 修改 App.tsx - 添加状态和导入 (15 分钟)

### 2.1 添加导入

在 `src/App.tsx` 文件顶部添加:

```typescript
import { recoveryService } from './services/recoveryService';
import type { RecoverySuggestion, RecoveryAction } from './services/recoveryService';
import { RecoverySuggestionPanel } from './components/RecoverySuggestion';
```

### 2.2 添加状态

在 `function App()` 内部，找到其他 `useState` 声明，添加:

```typescript
const [recoverySuggestion, setRecoverySuggestion] = useState<RecoverySuggestion | null>(null);
```

---

## 步骤 3: 修改错误处理逻辑 (60 分钟)

### 3.1 修改 handleSelectProduct 中的钱包连接错误处理

**找到这段代码** (大约在第 120-135 行):

```typescript
} catch (error: any) {
  console.error('❌ 钱包连接失败:', error);
  
  if (error.code === 4001 || error.message.includes('User rejected')) {
    setError('您拒绝了钱包连接请求，请重新尝试');
  } else if (error.message.includes('安装 MetaMask')) {
    setError('请先安装 MetaMask 钱包插件');
  } else {
    setError(error.message || '连接钱包失败，请重试');
  }
  
  setState('showing_products');
  return;
}
```

**替换为**:

```typescript
} catch (error: any) {
  console.error('❌ 钱包连接失败:', error);
  
  // 🆕 使用恢复服务生成建议
  const suggestion = recoveryService.analyzeError(error, {
    chain: nft.chain,
  });
  
  setRecoverySuggestion(suggestion);
  setError(suggestion.message);
  setState('showing_products');
  return;
}
```

### 3.2 修改 handleConfirmPayment 中的支付失败处理

**找到这段代码** (大约在第 280-290 行):

```typescript
} catch (error: any) {
  console.error('支付执行错误:', error);

  setError(error.message || '支付失败');
  const failedResult = {
    success: false,
    error: error.message || '支付失败',
    timestamp: Date.now(),
  };
  setPaymentResult(failedResult);
  
  if (paymentPlan) {
    transactionService.saveTransaction(failedResult, paymentPlan.nft);
  }
  
  setState('error');
}
```

**替换为**:

```typescript
} catch (error: any) {
  console.error('支付执行错误:', error);

  // 🆕 使用恢复服务分析错误
  const suggestion = recoveryService.analyzeError(error, {
    chain: paymentPlan?.nft.chain,
    nft: paymentPlan?.nft,
    balance: wallet?.balance,
    required: paymentPlan?.nft.price.amount,
  });
  
  setRecoverySuggestion(suggestion);
  setError(suggestion.message);
  
  const failedResult = {
    success: false,
    error: suggestion.message,
    timestamp: Date.now(),
  };
  setPaymentResult(failedResult);
  
  if (paymentPlan) {
    transactionService.saveTransaction(failedResult, paymentPlan.nft);
  }
  
  setState('error');
}
```

### 3.3 修改步骤执行中的错误处理

**找到这段代码** (大约在第 220-230 行):

```typescript
} catch (stepError: any) {
  console.error(`❌ 步骤失败: ${step.name}`, stepError);
  
  updatedPlan = smartPlannerService.updateStepStatus(
    updatedPlan,
    step.id,
    'failed',
    stepError.message
  );
  setPaymentPlan(updatedPlan);
  
  throw stepError;
}
```

**替换为**:

```typescript
} catch (stepError: any) {
  console.error(`❌ 步骤失败: ${step.name}`, stepError);
  
  // 🆕 分析步骤失败原因
  const suggestion = recoveryService.analyzeError(stepError, {
    chain: paymentPlan.nft.chain,
    balance: wallet?.balance,
    required: paymentPlan.nft.price.amount,
  });
  
  setRecoverySuggestion(suggestion);
  
  updatedPlan = smartPlannerService.updateStepStatus(
    updatedPlan,
    step.id,
    'failed',
    suggestion.message
  );
  setPaymentPlan(updatedPlan);
  
  throw stepError;
}
```

---

## 步骤 4: 添加恢复操作处理函数 (30 分钟)

在 `function App()` 内部，添加以下函数:

```typescript
// 处理恢复操作
const handleRecoveryAction = async (action: RecoveryAction) => {
  console.log('🔧 执行恢复操作:', action.type, action.label);
  
  switch (action.type) {
    case 'retry':
      // 重试当前操作
      setRecoverySuggestion(null);
      
      if (currentState === 'showing_products' && matchedProducts.length > 0) {
        // 如果在商品列表页面，让用户重新选择
        setState('showing_products');
      } else if (paymentPlan) {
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
```

---

## 步骤 5: 修改 UI 渲染 - 显示恢复建议 (45 分钟)

### 5.1 修改商品列表页面的错误显示

**找到 `case 'showing_products':` 这部分代码**，在返回的 JSX 中添加恢复建议显示:

```typescript
case 'showing_products':
case 'payment_planning':
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        {/* 用户输入 */}
        <div className="p-8 pb-0">
          {/* ... 原有代码 ... */}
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

        {/* 商品列表 */}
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
            chainRecommendation={chainRecommendation || undefined}
            onConfirm={handleConfirmPayment}
            onCancel={handleCancelPayment}
          />
        )}
      </div>
    </div>
  );
```

### 5.2 修改错误状态页面

**找到 `case 'error':` 部分**，替换为:

```typescript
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
```

---

## 步骤 6: 测试 (45 分钟)

### 6.1 测试钱包连接错误

**场景 1: 未安装 MetaMask**
1. 在无 MetaMask 的浏览器中打开应用
2. 选择任意商品
3. 应显示: "请先安装 MetaMask 钱包插件"
4. 应显示"安装 MetaMask"按钮（点击会打开官网）

**场景 2: 用户拒绝连接**
1. 选择商品
2. 在 MetaMask 弹窗中点击"拒绝"
3. 应显示: "您取消了此次操作"
4. 应显示"重新开始"按钮

### 6.2 测试网络切换错误

**场景: 切换失败**
1. 连接钱包
2. 选择不同链的商品
3. 在切换网络时点击"拒绝"
4. 应显示手动切换指引
5. 应显示"手动切换指引"和"重试"按钮

### 6.3 测试余额不足

**场景: 测试网余额不足**
1. 使用余额为 0 的测试钱包
2. 选择一个商品
3. 应显示: "您的 Sepolia 余额不足"
4. 应显示"打开水龙头"按钮（点击会打开水龙头网站）

### 6.4 测试交易失败

**场景: Gas 不足**
1. 在支付确认后，在 MetaMask 中降低 Gas 费到极低
2. 确认交易
3. 等待交易失败
4. 应显示: "交易执行失败"
5. 应显示"重试"按钮

---

## 步骤 7: 清理和优化 (30 分钟)

### 7.1 清理控制台日志

确保所有新增的代码都有适当的日志:

```typescript
console.log('🔧 生成恢复建议:', suggestion.type);
console.log('   - 标题:', suggestion.title);
console.log('   - 操作数量:', suggestion.actions.length);
```

### 7.2 添加错误边界保护

在恢复操作中添加 try-catch:

```typescript
const handleRecoveryAction = async (action: RecoveryAction) => {
  try {
    console.log('🔧 执行恢复操作:', action.type);
    // ... 原有逻辑
  } catch (error) {
    console.error('恢复操作失败:', error);
    setError('恢复操作失败，请刷新页面重试');
  }
};
```

### 7.3 添加加载状态

在重试时显示加载状态:

```typescript
const [isRecovering, setIsRecovering] = useState(false);

const handleRecoveryAction = async (action: RecoveryAction) => {
  if (action.type === 'retry') {
    setIsRecovering(true);
    try {
      // ... 重试逻辑
    } finally {
      setIsRecovering(false);
    }
  }
  // ... 其他操作
};
```

---

## ✅ 完成检查清单

完成所有步骤后，检查以下项目:

- [ ] `RecoverySuggestion.tsx` 组件已创建
- [ ] `App.tsx` 已导入 `recoveryService` 和类型
- [ ] `recoverySuggestion` 状态已添加
- [ ] `handleSelectProduct` 错误处理已更新
- [ ] `handleConfirmPayment` 错误处理已更新
- [ ] 步骤失败错误处理已更新
- [ ] `handleRecoveryAction` 函数已添加
- [ ] 商品列表页面显示恢复建议
- [ ] 错误页面显示恢复建议
- [ ] 所有测试场景已通过
- [ ] 控制台日志清晰完整
- [ ] 错误边界已添加

---

## 🐛 常见问题

### 问题 1: 恢复建议不显示

**检查**:
- 是否在错误捕获处调用了 `recoveryService.analyzeError()`?
- 是否调用了 `setRecoverySuggestion()`?
- UI 中是否正确渲染 `recoverySuggestion`?

**解决**:
```typescript
// 确保错误处理中有这两行
const suggestion = recoveryService.analyzeError(error, context);
setRecoverySuggestion(suggestion);
```

### 问题 2: 按钮点击无反应

**检查**:
- `handleRecoveryAction` 是否正确传递给组件?
- `switch` 语句是否覆盖了所有 `action.type`?

**解决**:
```typescript
<RecoverySuggestionPanel
  suggestion={recoverySuggestion}
  onAction={handleRecoveryAction} // 确保传递
/>
```

### 问题 3: 外部链接打不开

**检查**:
- `action.url` 是否存在?
- `window.open` 是否被浏览器拦截?

**解决**:
```typescript
if (action.url) {
  window.open(action.url, '_blank', 'noopener,noreferrer');
}
```

---

## 📚 参考资料

- `src/services/recoveryService.ts` - 恢复服务实现
- `WALLET_CONNECTION_FIX.md` - 钱包连接优化文档
- `analysis/WALLET_CONNECTION_ANALYSIS.md` - 完整分析报告

---

**预计完成时间**: 3-4 小时  
**难度**: 中等  
**优先级**: 高

祝实施顺利! 🚀
