# 🎯 快速参考

## 一分钟启动

```bash
cd /Volumes/ZHITAI_7100/web-dome/AILayer
pnpm install
pnpm dev
```

打开 http://localhost:5173

## 核心命令

| 命令 | 说明 |
|------|------|
| `pnpm install` | 安装依赖 |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建生产版本 |
| `pnpm preview` | 预览生产版本 |
| `pnpm lint` | 代码检查 |
| `pnpm format` | 代码格式化 |

## 项目结构

```
AILayer/
├── src/
│   ├── components/         # UI 组件
│   │   ├── WelcomeScreen.tsx
│   │   ├── VoiceInput.tsx
│   │   ├── AIParsingLoader.tsx
│   │   ├── ProductList.tsx
│   │   ├── ProductCard.tsx
│   │   ├── PaymentConfirm.tsx      # 新增
│   │   ├── PaymentExecuting.tsx    # 新增
│   │   ├── PaymentSuccess.tsx      # 新增
│   │   ├── PaymentFailed.tsx       # 新增
│   │   └── TransactionHistory.tsx  # 新增
│   ├── services/           # 业务逻辑
│   │   ├── speechService.ts
│   │   ├── claudeService.ts
│   │   ├── catalogService.ts
│   │   ├── plannerService.ts
│   │   ├── walletService.ts
│   │   ├── executorService.ts
│   │   └── transactionService.ts   # 新增
│   ├── store/              # 状态管理
│   │   └── useAppStore.ts
│   ├── types/              # 类型定义
│   │   ├── intent.ts
│   │   ├── nft.ts
│   │   ├── payment.ts
│   │   ├── state.ts
│   │   └── transaction.ts          # 新增
│   ├── data/               # Mock 数据
│   │   ├── chainConfig.ts
│   │   └── mockNFTs.ts
│   ├── utils/              # 工具函数
│   │   └── constants.ts
│   ├── App.tsx             # 主应用
│   └── main.tsx            # 入口
├── public/                 # 静态资源
├── package.json
├── README.md
├── GETTING_STARTED.md
├── PROJECT_COMPLETION.md   # 新增
├── INSTALLATION_GUIDE.md   # 新增
├── CHANGELOG.md            # 新增
└── QUICK_REFERENCE.md      # 新增
```

## 状态流转

```
welcome → listening → parsing → showing_products 
    ↓
payment_planning → payment_executing → success
    ↓                    ↓
   error ←---------------┘
```

## 环境变量

```env
# AI 配置（二选一，或不配置）
VITE_OPENAI_API_KEY=sk-xxx           # 推荐：OpenAI
VITE_ANTHROPIC_API_KEY=sk-ant-xxx   # 备选：Claude

# RPC URLs（可选）
VITE_ETHEREUM_RPC_URL=your_url
VITE_SEPOLIA_RPC_URL=your_url
```

**优先级**: OpenAI > Claude > 规则解析

## 语音输入示例

```
"我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
"帮我找一些数字艺术品，价格在 0.5 ETH 以内"
"我要买游戏道具，在 Polygon 链上"
"找一些音乐 NFT"
```

## 支持的网络

| 网络 | Chain ID | 测试网 |
|------|----------|--------|
| Ethereum | 1 | ❌ |
| Sepolia | 11155111 | ✅ |
| Polygon | 137 | ❌ |
| Base | 8453 | ❌ |

推荐测试网：**Sepolia**

## 获取测试 ETH

- https://sepoliafaucet.com/
- https://www.infura.io/faucet/sepolia

## 关键功能

### ✅ 已实现
- [x] 语音识别
- [x] AI 意图解析
- [x] 商品匹配
- [x] 钱包连接
- [x] 支付确认
- [x] 支付执行
- [x] 成功/失败页面
- [x] 交易历史

### ⏳ 待实现
- [ ] 多语言支持
- [ ] 移动端优化
- [ ] 真实 NFT 合约

## 快速调试

### 浏览器控制台
```javascript
// 查看状态
console.log(window.__REACT_DEVTOOLS_GLOBAL_HOOK__)

// 查看交易历史
localStorage.getItem('voice_web3_pay_transactions')

// 清空交易历史
localStorage.removeItem('voice_web3_pay_transactions')
```

### 常见问题

**Q: 语音识别不工作？**
A: 使用 Chrome 浏览器，允许麦克风权限

**Q: 钱包连接失败？**
A: 确保 MetaMask 已安装并解锁

**Q: 没有 API Key？**
A: 系统会自动降级到规则解析，功能正常

**Q: 测试 ETH 在哪获取？**
A: 访问 Sepolia 水龙头

## 技术栈速查

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.2 | UI 框架 |
| TypeScript | 5.3 | 类型系统 |
| Vite | 5.1 | 构建工具 |
| Tailwind | 3.4 | 样式 |
| ethers.js | 6.11 | Web3 |
| Zustand | 4.5 | 状态管理 |
| Framer Motion | 11.0 | 动画 |
| canvas-confetti | 1.9 | 庆祝效果 |

## 性能指标

- 首屏加载: < 2s
- 语音识别响应: < 1s
- AI 解析: 2-5s
- 支付执行: 依赖网络

## 浏览器支持

| 浏览器 | 版本 | 支持度 |
|--------|------|--------|
| Chrome | >= 90 | ✅ 完全支持 |
| Edge | >= 90 | ✅ 完全支持 |
| Safari | >= 14 | ⚠️ 部分支持 |
| Firefox | >= 88 | ⚠️ 部分支持 |

推荐浏览器：**Chrome**

## 有用的链接

- 📚 项目文档: [README.md](./README.md)
- 🚀 安装指南: [INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md)
- ✅ 完成说明: [PROJECT_COMPLETION.md](./PROJECT_COMPLETION.md)
- 📝 更新日志: [CHANGELOG.md](./CHANGELOG.md)
- 🎓 快速开始: [GETTING_STARTED.md](./GETTING_STARTED.md)

## 联系方式

- GitHub Issues
- 项目反馈
- 技术支持

---

**提示**: 收藏本页面以便快速查阅！
