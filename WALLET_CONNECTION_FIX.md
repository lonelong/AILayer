# 钱包连接优化 - 修复说明

## 问题描述
原先的流程中，钱包连接是作为支付流程中的一个步骤，用户点击"确认并支付"后才开始连接钱包。这导致：
- 用户在确认对话框中看不到自己的钱包地址和余额
- 用户体验不佳，需要"先确认后连接"
- 无法提前发现余额不足等问题

## 解决方案
**在选择商品时就连接钱包**，让用户在确认支付前就能看到自己的钱包信息。

## 修改内容

### 1. App.tsx - handleSelectProduct 函数
**位置**: `src/App.tsx`

**修改内容**:
- 在生成支付计划之前，先检查钱包连接状态
- 如果钱包未连接，立即调用 `walletService.connect()`
- 连接成功后，使用钱包的 chainId 生成支付计划
- 完善错误处理，区分不同的连接失败原因

**关键代码**:
```typescript
// 步骤 1: 首先连接钱包（如果还未连接）
console.log('🔗 检查钱包连接状态...');
let currentWallet = wallet;

if (!currentWallet) {
  console.log('   - 钱包未连接，开始连接...');
  try {
    currentWallet = await walletService.connect();
    setWallet(currentWallet);
    console.log('✅ 钱包连接成功');
    // ... 详细日志
  } catch (error: any) {
    // 区分不同错误类型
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
}
```

### 2. smartPlannerService.ts - 移除"连接钱包"步骤
**位置**: `src/services/smartPlannerService.ts`

**修改内容**:
- 移除了支付步骤中的 `connect-wallet` 步骤
- 添加注释说明钱包已在选择商品时连接
- 更新步骤编号（步骤 1 → 切换网络，步骤 2 → 检查余额，等等）

**修改前**:
```typescript
steps.push({
  id: 'connect-wallet',
  name: '连接钱包',
  description: '连接 MetaMask 钱包获取地址',
  status: 'pending',
  required: true,
});
```

**修改后**:
```typescript
// 注意: "连接钱包"步骤已在选择商品时完成，这里不再需要
```

### 3. App.tsx - handleConfirmPayment 函数
**位置**: `src/App.tsx`

**修改内容**:
- 移除了 `connect-wallet` case 的处理逻辑
- 因为钱包已经在选择商品时连接完成

**修改前**:
```typescript
switch (step.id) {
  case 'connect-wallet':
    const walletInfo = await walletService.connect();
    setWallet(walletInfo);
    break;
  
  case 'switch-network':
    // ...
}
```

**修改后**:
```typescript
switch (step.id) {
  case 'switch-network':
    // ...
}
```

### 4. PaymentConfirm.tsx - 更新钱包地址显示
**位置**: `src/components/PaymentConfirm.tsx`

**修改内容**:
- 将"点击确认后将连接钱包"改为"钱包未连接"
- 颜色从 `text-amber-600` 改为 `text-red-600`，突出显示异常状态
- 实际上，由于我们在选择商品时就连接了钱包，这个状态不应该出现

## 优化效果

### 修改前的流程
```
1. 用户选择商品
2. 显示确认对话框（钱包地址：点击确认后将连接钱包）
3. 用户点击"确认并支付"
4. 连接钱包（弹出 MetaMask）
5. 用户授权连接
6. 开始执行交易
```

### 修改后的流程
```
1. 用户选择商品
2. 自动连接钱包（弹出 MetaMask）
3. 用户授权连接
4. 显示确认对话框（钱包地址：0x1234...5678，余额：1.5 ETH）
5. 用户确认交易信息
6. 用户点击"确认并支付"
7. 直接执行交易
```

### 用户体验提升
✅ **提前连接**: 用户在看到确认对话框前就完成钱包连接
✅ **信息透明**: 确认对话框显示真实的钱包地址和余额
✅ **错误提前**: 如果余额不足或连接失败，在确认前就能发现
✅ **流程清晰**: 符合"先登录后购买"的常规电商流程
✅ **减少步骤**: 支付执行时少了一个步骤，更快完成

## 错误处理改进

新增了更详细的错误处理：

1. **用户拒绝连接**: 显示"您拒绝了钱包连接请求，请重新尝试"
2. **未安装 MetaMask**: 显示"请先安装 MetaMask 钱包插件"
3. **其他错误**: 显示具体的错误信息

所有错误都会让用户停留在商品列表页面，可以重新选择商品尝试。

## 测试建议

### 1. 正常流程测试
- 语音输入 → 匹配商品 → 选择商品
- 应立即弹出 MetaMask 连接请求
- 授权后应显示确认对话框，能看到钱包地址

### 2. 钱包已连接测试
- 先通过一次完整流程连接钱包
- 返回商品列表，再次选择商品
- 应该不再弹出连接请求，直接显示确认对话框

### 3. 错误处理测试
- **测试拒绝连接**: 在 MetaMask 弹窗中点击"拒绝"
- **测试未安装**: 在没有 MetaMask 的浏览器中测试
- **测试余额不足**: 使用余额为 0 的测试钱包

### 4. 跨链测试
- 选择不同链的商品（如 Polygon、Base）
- 确认支付计划中包含"切换网络"步骤
- 验证钱包信息在切链后更新

## 相关文件

修改的文件列表：
- `src/App.tsx`
- `src/services/smartPlannerService.ts`
- `src/components/PaymentConfirm.tsx`

## 版本信息
- **修改日期**: 2026-01-22
- **修改原因**: 优化用户体验，在选择商品时连接钱包
- **影响范围**: 钱包连接流程、支付计划生成、确认对话框显示
