# Voice Web3 Pay

一个由 AI 驱动的 Web3 语音购物平台，让用户通过自然语言完成从发现到支付的完整购物流程。

## ✨ 特性

- 🎤 **零学习成本**: 语音交互，无需了解钱包、Gas、签名等概念
- 🤖 **AI 智能理解**: 自动识别商品类型、预算、链偏好
- ⚡ **一站式体验**: 发现 → 购买 → 支付 → 使用全流程打通
- 🔐 **安全可靠**: 基于 MetaMask 钱包，交易透明可追溯

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- pnpm / npm / yarn
- Chrome 浏览器（支持语音识别）
- MetaMask 钱包插件

### 安装依赖

```bash
# 使用 pnpm
pnpm install

# 或使用 npm
npm install

# 或使用 yarn
yarn install
```

### 配置环境变量（可选）

复制 `.env.example` 到 `.env` 并填入您的配置:

```bash
cp .env.example .env
```

编辑 `.env` 文件:

```env
# AI 配置（多选一，或不配置使用规则解析）
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here      # 首选：DeepSeek（性价比高）
# VITE_OPENAI_API_KEY=your_openai_api_key_here        # 备选：OpenAI GPT-4
# VITE_ANTHROPIC_API_KEY=your_anthropic_api_key_here  # 备选：Claude

# 区块链 RPC（可选）
VITE_ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
VITE_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
```

**说明**：
- 🔑 **DeepSeek API** (首选推荐): 性价比极高，中文理解优秀 → [配置指南](./DEEPSEEK_GUIDE.md)
- 🔑 **OpenAI API** (备选): 更容易获取，支持 GPT-4o → [配置指南](./OPENAI_GUIDE.md)
- 🔑 **Claude API** (备选): 长上下文能力强
- 📝 **不配置**: 系统使用基于规则的解析，功能完整
- ⚡ **优先级**: DeepSeek > OpenAI > Claude > 规则解析

### 启动开发服务器

```bash
# 使用 pnpm
pnpm dev

# 或使用 npm
npm run dev

# 或使用 yarn
yarn dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
pnpm build
```

## 📖 使用说明

### 基本流程

1. **点击开始**: 在欢迎页面点击"开始语音购物"
2. **语音输入**: 说出您的需求，例如"我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
3. **查看商品**: AI 会自动匹配符合您需求的商品
4. **选择购买**: 点击心仪商品的"选择购买"按钮
5. **连接钱包**: 系统会自动连接 MetaMask 钱包
6. **完成支付**: 确认交易并等待上链

### 语音输入示例

```
"我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
"帮我找一些数字艺术品，价格在 0.5 ETH 以内"
"我要买游戏道具，在 Polygon 链上"
"找一些音乐 NFT"
```

## 🏗️ 技术架构

### 技术栈

- **前端框架**: React 18 + TypeScript
- **状态管理**: Zustand
- **UI 库**: Tailwind CSS + shadcn/ui
- **动画**: Framer Motion
- **AI**: DeepSeek / OpenAI / Claude API
- **语音**: Web Speech API
- **Web3**: ethers.js 6.x
- **构建工具**: Vite

### 项目结构

```
src/
├── components/       # UI 组件
├── services/        # 业务逻辑层
├── store/           # 状态管理
├── types/           # 类型定义
├── data/            # Mock 数据
├── hooks/           # 自定义 Hooks
├── utils/           # 工具函数
├── App.tsx          # 主应用
└── main.tsx         # 入口文件
```

## 🔧 AI 配置说明

### 选项 1: DeepSeek API (🌟 推荐)

**优势**：
- ✅ 💰 性价比极高（比 GPT-4 便宜 90%+）
- ✅ 🇨🇳 中文理解能力优秀
- ✅ 🚀 推理速度快
- ✅ 🎯 专注于对话和理解场景
- ✅ 📝 简单易用的 API

**获取方式**：
1. 访问 https://platform.deepseek.com/
2. 注册/登录账号（支持微信、邮箱）
3. 进入 API Keys 页面创建密钥
4. 复制 API Key 到 `.env` 文件

**定价**（仅供参考）：
- Input: ¥0.001 / 1K tokens
- Output: ¥0.002 / 1K tokens
- 相比 GPT-4 节省 90%+ 成本

### 选项 2: OpenAI API

**优势**：
- ✅ 更容易注册和获取
- ✅ 支持多种模型 (GPT-4o, GPT-3.5-turbo 等)
- ✅ 更成熟的生态和文档
- ✅ 灵活的定价

**获取方式**：
1. 访问 https://platform.openai.com/
2. 注册/登录账号
3. 创建 API Key: https://platform.openai.com/api-keys
4. 配置到 `.env` 文件

📖 **详细教程**: [查看 OpenAI 配置指南](./OPENAI_GUIDE.md)

### 选项 3: Anthropic Claude API

**优势**：
- ✅ 中文理解能力更强
- ✅ 更长的上下文窗口

**获取方式**：
1. 访问 https://console.anthropic.com/
2. 注册账号（可能需要翻墙）
3. 创建 API Key
4. 配置到 `.env` 文件

### 选项 4: 不使用 API (规则解析)

**如果不配置任何 API Key**，系统会自动使用基于规则的意图解析：
- ✅ 完全免费
- ✅ 无需注册
- ✅ 功能完整可用
- ⚠️ 智能程度稍低

### 支持的区块链网络

- Ethereum Mainnet
- Sepolia Testnet (测试网)
- Polygon
- Base

## 🎯 开发路线图

- [x] 基础语音识别
- [x] AI 意图解析
- [x] 商品匹配
- [x] 钱包连接
- [x] 支付执行
- [x] 交易确认
- [x] 历史记录
- [x] 支付流程可视化
- [x] 成功/失败页面
- [ ] 多语言支持
- [ ] 移动端适配
- [ ] 真实 NFT 合约集成

## 🤝 贡献

欢迎提交 Issue 和 Pull Request!

## 📄 许可证

MIT License

## 🙏 致谢

- [Anthropic Claude](https://www.anthropic.com/) - AI 能力支持
- [ethers.js](https://docs.ethers.org/) - 以太坊交互
- [Tailwind CSS](https://tailwindcss.com/) - UI 样式
- [Zustand](https://github.com/pmndrs/zustand) - 状态管理
