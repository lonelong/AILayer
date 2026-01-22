# Sepolia 测试网配置说明

## ✅ 已完成的修改

### 1. 商品数据更新 (mockNFTs.ts)

所有商品的链已从 `ethereum` (主网) 更改为 `sepolia` (测试网)：

**修改的商品:**
- ✅ 周杰伦演唱会门票 VIP → `sepolia`
- ✅ 周杰伦演唱会门票 普通 → `sepolia`
- ✅ 五月天演唱会门票 → `sepolia`
- ✅ Bored Ape #8888 → `sepolia`
- ✅ CryptoPunk #1234 → `sepolia`
- ✅ 限量版专辑 - 七里香 → `sepolia`
- ✅ NBA Top Shot - LeBron Dunk → `sepolia`

**保持不变的商品:**
- 数字艺术 - 赛博朋克城市 → `polygon`
- Legendary Sword - Excalibur → `polygon`
- Dragon Pet Egg → `base`

### 2. 支付方式判断更新 (smartPlannerService.ts)

更新了原生代币支付的判断逻辑：

**修改前:**
```typescript
const isNativeToken = nft.price.currency === 'ETH' && nft.chain === 'ethereum';
```

**修改后:**
```typescript
const isNativeToken = nft.price.currency === 'ETH' && (nft.chain === 'ethereum' || nft.chain === 'sepolia');
```

这样 Sepolia 测试网上的 ETH 支付也会被正确识别为原生代币支付。

## 🔧 链配置信息

### Sepolia 测试网配置
```typescript
sepolia: {
  chainId: 11155111,
  chainName: 'Sepolia Testnet',
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'SepoliaETH',
    decimals: 18,
  },
  rpcUrls: ['https://eth-sepolia.g.alchemy.com/v2/demo'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
}
```

## 📋 使用流程

### 1. 准备 MetaMask 钱包

1. **添加 Sepolia 测试网**
   - 打开 MetaMask
   - 点击网络下拉菜单
   - 点击"添加网络"或"显示测试网络"
   - 选择 Sepolia Test Network

2. **获取测试 ETH**
   - 访问 Sepolia 水龙头获取测试币:
     - https://sepoliafaucet.com/
     - https://www.alchemy.com/faucets/ethereum-sepolia
     - https://faucet.quicknode.com/ethereum/sepolia
   - 输入你的钱包地址
   - 等待测试 ETH 到账（通常几分钟）

### 2. 测试购买流程

1. **确保钱包配置正确**
   - 网络: Sepolia Test Network
   - 余额: 至少 0.001 SepoliaETH（用于 gas 费和购买）

2. **执行购买**
   - 说出"我想买一个演唱会门票"
   - 系统匹配 Sepolia 上的商品
   - 选择商品后会自动连接钱包
   - 如果当前在其他网络，会提示切换到 Sepolia
   - 确认交易信息后执行购买

## 🎯 预期行为

### 正确的流程

1. **选择 Sepolia 商品**
   ```
   用户: "我想买周杰伦演唱会门票"
   系统: 匹配商品 → 连接钱包
   ```

2. **钱包在 Sepolia 网络**
   ```
   ✅ 钱包已连接: 0x1234...5678
   ✅ 当前链 ID: 11155111 (Sepolia)
   ✅ 不需要切换网络
   支付步骤: 检查余额 → 执行购买
   ```

3. **钱包在其他网络（如 Ethereum 主网）**
   ```
   ✅ 钱包已连接: 0x1234...5678
   ⚠️ 当前链 ID: 1 (Ethereum)
   ⚠️ 需要切换到 Sepolia
   支付步骤: 切换网络 → 检查余额 → 执行购买
   ```

### 控制台日志示例

```
🛍️ 开始选择商品: 周杰伦演唱会门票 VIP
🔗 检查钱包连接状态...
✅ 钱包已连接: 0x1234...5678
📋 生成智能支付计划...
   - 商品: 周杰伦演唱会门票 VIP
   - 链: sepolia
   - 价格: 0.0008 ETH
   - 当前链 ID: 11155111
   - 目标链 ID: 11155111
   - 需要切链: false
   - 原生代币支付: true
   - ERC20 支付: false
✅ 智能支付计划生成完成
   - 总步骤数: 2
   - 步骤列表: 检查余额 → 执行购买
💬 显示确认对话框
```

## 🧪 测试要点

### 场景 1: 钱包已在 Sepolia
- [ ] 选择商品不需要切换网络
- [ ] 支付步骤只有 2 个（检查余额 → 购买）
- [ ] 确认框显示 "Sepolia 测试网"

### 场景 2: 钱包在主网
- [ ] 选择商品后提示切换网络
- [ ] 支付步骤有 3 个（切换网络 → 检查余额 → 购买）
- [ ] MetaMask 弹出切换网络请求

### 场景 3: 余额不足
- [ ] 在"检查余额"步骤失败
- [ ] 显示"账户余额不足"错误
- [ ] 可以去水龙头获取测试币后重试

## ⚠️ 注意事项

### 1. 测试网特性
- Sepolia 是测试网络，所有资产都没有实际价值
- 测试网的区块确认可能比主网慢
- 测试网可能会重置或更新

### 2. 合约地址
- 当前使用的是示例合约地址
- 实际部署时需要替换为真实的 Sepolia 合约地址
- 建议在合约部署后更新 `mockNFTs.ts` 中的地址

### 3. Gas 费估算
- 测试网的 Gas 费通常很低
- 估算值可能与实际值有差异
- 建议保留一些余额用于 Gas 费

## 🔄 切换回主网

如果需要切换回主网，修改以下文件：

1. **`src/data/mockNFTs.ts`**
   - 将所有 `chain: 'sepolia'` 改回 `chain: 'ethereum'`

2. **`src/services/smartPlannerService.ts`**
   - 可选：移除 `|| nft.chain === 'sepolia'` 判断

## 📊 网络对比

| 特性 | Ethereum 主网 | Sepolia 测试网 |
|------|--------------|---------------|
| Chain ID | 1 | 11155111 |
| 代币价值 | 有实际价值 | 无实际价值 |
| Gas 费 | 较高 | 很低/免费 |
| 获取代币 | 需要购买 | 水龙头免费获取 |
| 区块时间 | ~12秒 | ~12秒 |
| 浏览器 | etherscan.io | sepolia.etherscan.io |

## ✅ 验收标准

- [ ] 所有 Sepolia 商品正确显示
- [ ] 钱包能正确连接到 Sepolia
- [ ] 支付计划正确生成（包含/不包含切换网络步骤）
- [ ] 能够成功执行测试交易
- [ ] 控制台无错误日志
- [ ] UI 显示正确的网络名称
