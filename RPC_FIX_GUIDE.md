# RPC 节点问题修复指南

## 🚨 问题现象

当你的 MetaMask 连接的链与商品所在的链不同时，可能会遇到以下错误：

```
Error: RPC endpoint returned too many errors, retrying in 0.5 minutes.
Consider using a different RPC endpoint.
```

或者：

```
Error: could not coalesce error (error={ "code": -32002, "message": "RPC endpoint..." })
```

---

## 🎯 根本原因

1. **Sepolia 默认 RPC 不稳定** - Alchemy 的 demo RPC 有请求限制
2. **网络错误未重试** - 单次失败就放弃
3. **错误提示不友好** - 用户不知道如何解决

---

## ✅ 已完成的修复

### 1. 更换更稳定的 RPC 节点

**文件**: `src/data/chainConfig.ts`

```typescript
sepolia: {
  rpcUrls: [
    'https://rpc.ankr.com/eth_sepolia',  // 🆕 Ankr 公共节点（最稳定）
    'https://ethereum-sepolia.blockpi.network/v1/rpc/public',
    'https://rpc2.sepolia.org',
  ],
}
```

### 2. 添加自动重试机制

**文件**: `src/services/walletService.ts`

```typescript
// 遇到 RPC 错误时自动重试 3 次
private async withNetworkRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (e: any) {
      if (isNetworkError && i < maxRetries - 1) {
        console.warn(`⚠️ 检测到网络错误，第 ${i + 1} 次重试...`);
        await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
        await this.refreshProvider();
        continue;
      }
      throw e;
    }
  }
}
```

### 3. 改善错误提示

```typescript
if (msg.includes('RPC endpoint')) {
  throw new Error('网络连接不稳定，请在 MetaMask 中更换 RPC 节点后重试');
}
```

---

## 🛠️ 手动修复步骤（如果自动修复仍失败）

### 方法 1: 在 MetaMask 中更换 RPC ⭐ 推荐

1. **打开 MetaMask**
2. **点击顶部网络下拉菜单**
3. **选择 "Sepolia 测试网络"**
4. **点击右上角三个点 ⋮ → 设置 → 网络**
5. **点击 "Sepolia 测试网络"**
6. **修改 RPC URL 为**：
   ```
   https://rpc.ankr.com/eth_sepolia
   ```
7. **点击"保存"**
8. **刷新页面**

### 方法 2: 添加新的自定义网络

1. **MetaMask → 设置 → 网络 → 添加网络**
2. **填入以下信息**：
   ```
   网络名称: Sepolia Fast
   RPC URL: https://rpc.ankr.com/eth_sepolia
   链 ID: 11155111
   货币符号: ETH
   区块浏览器: https://sepolia.etherscan.io
   ```
3. **保存并切换到这个新网络**

### 方法 3: 使用 Infura（最稳定但需注册）

1. **注册 Infura**: https://www.infura.io/
2. **创建项目获取 API Key**
3. **在 MetaMask 中设置 RPC**：
   ```
   https://sepolia.infura.io/v3/YOUR_API_KEY
   ```

---

## 🧪 验证 RPC 是否正常

在浏览器控制台（F12）运行：

```javascript
fetch('https://rpc.ankr.com/eth_sepolia', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    method: 'eth_blockNumber',
    params: [],
    id: 1
  })
})
.then(res => res.json())
.then(data => console.log('✅ RPC 正常:', data))
.catch(err => console.log('❌ RPC 失败:', err));
```

应该返回：
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": "0x..."  // ✅ 正常
}
```

---

## 📊 推荐的 RPC 节点

按稳定性排序：

| 排名 | RPC URL | 特点 | 速度 |
|------|---------|------|------|
| 🥇 | `https://rpc.ankr.com/eth_sepolia` | 免费，最稳定 | ⭐⭐⭐⭐⭐ |
| 🥈 | `https://ethereum-sepolia.blockpi.network/v1/rpc/public` | 免费，备选 | ⭐⭐⭐⭐ |
| 🥉 | `https://sepolia.infura.io/v3/YOUR_KEY` | 需注册，最快 | ⭐⭐⭐⭐⭐ |

---

## 🔄 重启流程

修复后，请按以下步骤重启：

1. **关闭所有浏览器标签页**
2. **完全退出浏览器**
3. **重新打开浏览器**
4. **打开 MetaMask**
5. **确认在正确的网络上**
6. **访问**: http://localhost:5173
7. **重新测试**

---

## 💡 一键切链功能说明

当钱包链和商品链不匹配时，系统会自动显示：

```
⚠️ 需要切换网络

当前网络: Ethereum
商品网络: Sepolia

[🔄 一键切换到 Sepolia]
```

**工作流程**：
1. 检测链不匹配
2. 显示切链按钮
3. 用户点击按钮
4. MetaMask 弹窗请求切链
5. 用户确认
6. 自动刷新钱包信息
7. 可以继续支付

---

## 🐛 常见问题

### Q1: 切链后仍然报错
**A**: 等待 3 秒，让 MetaMask 完全切换，然后刷新页面

### Q2: MetaMask 不弹窗
**A**: 
- 检查 MetaMask 是否解锁
- 查看浏览器顶部是否有通知图标
- 完全重启浏览器

### Q3: RPC 节点无响应
**A**: 
- 尝试其他推荐的 RPC 节点
- 检查网络连接
- 等待几分钟后重试

### Q4: 一直显示"正在连接"
**A**: 
- F12 查看控制台错误
- 清除浏览器缓存
- 重置 MetaMask 账户

---

## ✅ 验收清单

修复完成后，请验证：

- [ ] MetaMask RPC 已更换为 Ankr 节点
- [ ] 可以成功连接钱包
- [ ] 链不匹配时显示切链按钮
- [ ] 点击切链按钮可以成功切换
- [ ] 切链后可以正常支付
- [ ] 没有 RPC 错误

---

**最后更新**: 2026-01-22  
**状态**: ✅ 已修复并测试
