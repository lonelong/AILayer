# Sepolia 测试网合约部署指南

## 🎯 目标
部署一个**超简洁的 ERC721 NFT 合约**到 Sepolia 测试网，实现：
1. ✅ 用户可以购买 NFT (mint)
2. ✅ 合约收到的钱可以提取到你的钱包

---

## 📝 智能合约代码

创建文件：`ConcertTicket.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ConcertTicket is ERC721, Ownable {
    uint256 public constant TICKET_PRICE = 0.000002 ether;  // 非常便宜，方便测试
    uint256 public nextTokenId = 1;
    
    // 构造函数
    constructor() ERC721("Concert Ticket", "TICKET") Ownable(msg.sender) {}
    
    // 购买门票（支付后自动 mint）
    function mint() public payable {
        require(msg.value >= TICKET_PRICE, "Insufficient payment");
        
        uint256 tokenId = nextTokenId;
        nextTokenId++;
        
        _safeMint(msg.sender, tokenId);
    }
    
    // 提取合约中的钱到你的钱包
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(owner()).transfer(balance);
    }
    
    // 查询合约余额
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    // 查询已 mint 的总数
    function totalMinted() public view returns (uint256) {
        return nextTokenId - 1;
    }
}
```

---

## 🚀 部署步骤（使用 Remix IDE）

### 1️⃣ 准备工作

#### 领取 Sepolia 测试 ETH
如果你的 MetaMask Sepolia 账户余额为 0：

**推荐：Alchemy Faucet**
- 访问：https://sepoliafaucet.com
- 输入你的 MetaMask 钱包地址
- 点击 "Send Me ETH"
- 等待 30 秒，会收到 0.5 SepoliaETH

**备选：Google Cloud Faucet**
- 访问：https://cloud.google.com/application/web3/faucet/ethereum/sepolia
- 登录 Google 账号
- 输入钱包地址
- 领取测试币

#### 确保 MetaMask 在 Sepolia 测试网
1. 打开 MetaMask
2. 点击顶部网络下拉菜单
3. 选择 "Sepolia 测试网络"
4. 如果没有，点击"显示/隐藏测试网络"开启

---

### 2️⃣ 在 Remix 中部署

#### Step 1: 打开 Remix
访问：https://remix.ethereum.org

#### Step 2: 创建合约文件
1. 左侧 "File Explorer" (文件夹图标)
2. 在 "contracts" 文件夹下右键
3. 选择 "New File"
4. 命名：`ConcertTicket.sol`
5. 将上面的合约代码复制粘贴进去
6. `Ctrl + S` 保存

#### Step 3: 编译合约
1. 左侧点击 "Solidity Compiler" （第二个图标，像字母S）
2. **Compiler 版本**：选择 `0.8.20` 或更高
3. 点击蓝色大按钮 "Compile ConcertTicket.sol"
4. ✅ 看到绿色勾勾 = 编译成功
5. ⚠️ 如果有黄色警告可以忽略

#### Step 4: 连接 MetaMask
1. 左侧点击 "Deploy & Run Transactions" （第三个图标）
2. **ENVIRONMENT**: 下拉选择 **"Injected Provider - MetaMask"**
3. MetaMask 会弹窗，选择你的账户
4. 点击 "连接"
5. 确认 MetaMask 显示 "Sepolia" 测试网

#### Step 5: 部署合约
1. **CONTRACT**: 确保选择 "ConcertTicket"
2. 点击橙色 "Deploy" 按钮
3. MetaMask 弹窗确认交易
   - Gas 费用约 0.001-0.003 SepoliaETH
   - 点击 "确认"
4. 等待 10-30 秒
5. ✅ 底部控制台显示绿色勾 = 部署成功！

#### Step 6: 获取合约地址
1. 底部 "Deployed Contracts" 区域
2. 展开你的合约（点击 > 符号）
3. 顶部显示合约地址，类似：
   ```
   CONCERTTICKET AT 0xABCD1234...5678 (SEPOLIA)
   ```
4. **复制这个地址！** 这就是你的合约地址

---

## 🎮 测试合约功能

### 1️⃣ 购买 NFT (mint)

在 Remix "Deployed Contracts" 中：

1. 找到 `mint` 函数（红色按钮）
2. 在上方 **VALUE** 输入框：
   - 输入：`2000000000000` 
   - 单位选择：`wei`
   - 或者单位选择 `gwei`，输入 `2000`
3. 点击红色 "transact" 按钮
4. MetaMask 确认交易
5. ✅ 成功！你现在拥有 Token ID #1

### 2️⃣ 查看合约余额

1. 点击蓝色 `getBalance` 按钮
2. 下方显示：`uint256: 2000000000000` 
3. 这就是合约收到的钱！

### 3️⃣ 查看已 mint 数量

1. 点击蓝色 `totalMinted` 按钮
2. 显示：`uint256: 1`
3. 表示已经 mint 了 1 个 NFT

### 4️⃣ 提取资金到你的钱包 💰

**重要：只有合约部署者（owner）可以提取！**

1. 点击橙色 `withdraw` 按钮
2. MetaMask 确认交易
3. ✅ 成功！合约中的钱转到你的 MetaMask！
4. 再次点击 `getBalance`，应该显示 `0`

---

## 🔍 在区块浏览器查看

### 访问 Sepolia Etherscan
https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS

替换 `YOUR_CONTRACT_ADDRESS` 为你的合约地址

### 你可以看到：
- ✅ 合约代码
- ✅ 所有交易记录
- ✅ NFT mint 记录
- ✅ 合约余额
- ✅ Token 持有者列表

---

## 📊 更新项目中的合约地址

部署成功后，需要更新项目代码：

### 文件：`src/data/mockNFTs.ts`

找到演唱会门票的配置，替换 `contractAddress`：

```typescript
{
  id: 'concert-1',
  name: '周杰伦演唱会门票 VIP',
  // ... 其他配置
  contractAddress: '0xYOUR_REAL_CONTRACT_ADDRESS_HERE',  // ← 替换这里！
  chain: 'sepolia',
  price: { amount: 0.000002, currency: 'ETH' },
}
```

同样更新 `concert-2` 的 contractAddress（使用同一个地址）

---

## 🧪 在项目中真实购买

更新合约地址后：

1. 启动项目：`pnpm dev`
2. 说："我想买周杰伦演唱会门票"
3. 选择商品
4. 点击"确认并支付"
5. MetaMask 会调用**你真实部署的合约**！
6. 支付 0.000002 ETH
7. ✅ 真实 mint 一个 NFT 到你的钱包！

### 验证 NFT
- 在 MetaMask 中：
  - 切换到 "NFT" 标签
  - 应该能看到 "Concert Ticket #1"
- 在 Sepolia Etherscan：
  - 查看你的钱包地址
  - 可以看到持有的 NFT

---

## 💡 合约功能说明

### 核心函数

| 函数 | 类型 | 功能 | 谁可以调用 |
|------|------|------|-----------|
| `mint()` | payable | 购买 NFT | 任何人 |
| `withdraw()` | onlyOwner | 提取资金 | 仅合约部署者 |
| `getBalance()` | view | 查询余额 | 任何人 |
| `totalMinted()` | view | 查询总数 | 任何人 |

### 价格设置
```solidity
uint256 public constant TICKET_PRICE = 0.000002 ether;
```
- 当前：0.000002 ETH (非常便宜，方便测试)
- 修改：改这个数字然后重新部署

### 安全特性
- ✅ 使用 OpenZeppelin 标准库
- ✅ `onlyOwner` 保护 withdraw
- ✅ `require` 检查支付金额
- ✅ 自动递增 tokenId

---

## 🐛 常见问题

### Q1: 编译失败
**A**: 检查 Solidity 版本是否 >= 0.8.20

### Q2: 部署时 MetaMask 不弹窗
**A**: 
- 刷新 Remix 页面
- 重新选择 "Injected Provider"
- 检查 MetaMask 是否解锁

### Q3: 交易失败："insufficient funds"
**A**: 
- 去水龙头领取 Sepolia ETH
- 确保至少有 0.005 ETH

### Q4: mint 时提示 "Insufficient payment"
**A**: 
- 检查 VALUE 输入框
- 必须 >= 2000000000000 wei
- 或 >= 0.000002 ether

### Q5: withdraw 失败："Ownable: caller is not the owner"
**A**: 
- 只有部署合约的账户可以 withdraw
- 确保 MetaMask 当前账户是部署者

### Q6: 找不到 NFT
**A**: 
- MetaMask 需要手动添加 NFT
- 点击 "Import NFT"
- 输入合约地址和 Token ID

---

## 📝 部署清单

部署完成后，记录以下信息：

```
✅ 合约地址: 0x_____________________________________
✅ 部署账户: 0x_____________________________________
✅ 部署交易: 0x_____________________________________
✅ 区块浏览器: https://sepolia.etherscan.io/address/0x...
✅ Token 名称: Concert Ticket
✅ Token 符号: TICKET
✅ 门票价格: 0.000002 ETH
```

---

## 🎉 恭喜！

你现在拥有：
- ✅ 一个真实的 NFT 智能合约
- ✅ 部署在 Sepolia 测试网上
- ✅ 可以真实购买和转账
- ✅ 可以提取收益到钱包
- ✅ 可以在区块浏览器查看

---

## 🚀 下一步

想要更多功能？可以添加：
- 设置最大供应量
- 批量 mint
- 白名单功能
- 可升级合约
- 版税分配
- 盲盒机制

需要帮助随时问我！🤝
