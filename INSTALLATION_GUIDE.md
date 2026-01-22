# 🚀 完整安装和运行指南

## 📋 前置要求

### 必需
- ✅ Node.js >= 18.0.0
- ✅ pnpm (推荐) / npm / yarn
- ✅ Chrome 浏览器（支持语音识别）
- ✅ MetaMask 钱包插件

### 可选
- Anthropic API Key（用于更好的 AI 解析，不配置也可以运行）

## 🛠️ 安装步骤

### 1. 克隆项目（如果还没有）
```bash
cd /Volumes/ZHITAI_7100/web-dome/AILayer
```

### 2. 安装依赖
```bash
pnpm install
```

安装过程会自动安装以下新依赖：
- `canvas-confetti` - 庆祝动画
- `@types/canvas-confetti` - TypeScript 类型

如果使用 npm：
```bash
npm install
```

如果使用 yarn：
```bash
yarn install
```

### 3. 配置环境变量（可选）

复制环境变量模板：
```bash
cp .env.example .env
```

编辑 `.env` 文件：
```env
# Anthropic API Key（可选，不配置会使用规则解析）
VITE_ANTHROPIC_API_KEY=your_api_key_here

# RPC URLs（使用默认值即可）
VITE_ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/demo
VITE_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/demo
```

**注意**：
- API Key 不是必需的，系统会自动降级到基于规则的解析
- 如需申请 API Key，访问：https://console.anthropic.com/

### 4. 启动开发服务器
```bash
pnpm dev
```

或：
```bash
npm run dev
```

服务器启动后，浏览器会自动打开 `http://localhost:5173`

## 🎮 使用指南

### 首次使用准备

#### 1. 安装 MetaMask
如果还没有安装 MetaMask：
1. 访问 https://metamask.io/
2. 下载并安装浏览器扩展
3. 创建或导入钱包
4. 保存好助记词（重要！）

#### 2. 切换到测试网络
为了安全测试，建议使用 Sepolia 测试网：
1. 打开 MetaMask
2. 点击顶部网络下拉菜单
3. 启用"显示测试网络"
4. 选择"Sepolia 测试网络"

#### 3. 获取测试 ETH
访问 Sepolia 水龙头获取免费测试 ETH：
- https://sepoliafaucet.com/
- https://www.infura.io/faucet/sepolia

### 完整操作流程

#### 步骤 1：开始语音购物
1. 点击欢迎页面的"开始语音购物"按钮
2. 浏览器会请求麦克风权限，点击"允许"

#### 步骤 2：语音输入需求
说出您的购物需求，例如：
- "我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
- "帮我找一些数字艺术品，价格在 0.5 ETH 以内"
- "我要买游戏道具，在 Polygon 链上"
- "找一些音乐 NFT"

**提示**：
- 说话要清晰
- 环境要安静
- 可以包含预算、链、类型等信息

#### 步骤 3：查看 AI 解析结果
系统会显示：
- 您的原始输入
- 提取的关键词
- 识别的预算
- 匹配的商品列表

#### 步骤 4：选择商品
1. 浏览商品卡片
2. 查看商品详情（图片、价格、属性等）
3. 点击"选择购买"按钮

#### 步骤 5：确认支付信息
在确认对话框中检查：
- ✅ 商品信息
- ✅ 价格
- ✅ Gas 费用估算
- ✅ 总计金额
- ✅ 钱包地址
- ✅ 网络信息

点击"确认并支付"继续

#### 步骤 6：支付执行过程
系统会自动完成以下步骤：
1. 🔐 连接钱包
2. 🌐 检查/切换网络
3. 💰 检查余额
4. ✅ 授权交易
5. ⚡ 执行支付

在 MetaMask 弹窗中确认交易

#### 步骤 7：查看结果

**成功情况**：
- 🎉 庆祝动画
- 📋 NFT 信息
- 🔗 交易哈希
- 🌐 区块链浏览器链接

**失败情况**：
- ❌ 错误信息
- 💡 解决建议
- 🔄 重试选项

#### 步骤 8：查看交易历史
1. 点击右下角的历史按钮
2. 查看所有交易记录
3. 筛选成功/失败记录
4. 查看统计信息

## 🐛 故障排除

### 语音识别问题

**问题：语音识别不工作**
- ✅ 确保使用 Chrome 浏览器
- ✅ 检查麦克风权限是否已授予
- ✅ 检查麦克风是否正常工作
- ✅ 确保环境安静

**问题：识别不准确**
- ✅ 说话要清晰、标准
- ✅ 使用普通话
- ✅ 避免环境噪音
- ✅ 尝试重新说一遍

### 钱包连接问题

**问题：MetaMask 连接失败**
- ✅ 确保 MetaMask 已安装
- ✅ 确保 MetaMask 已解锁
- ✅ 刷新页面重试
- ✅ 检查浏览器控制台错误

**问题：网络切换失败**
- ✅ 在 MetaMask 中手动切换网络
- ✅ 确保网络配置正确
- ✅ 重新连接钱包

### 支付问题

**问题：余额不足**
- ✅ 检查钱包余额
- ✅ 确保有足够的 ETH 支付 Gas
- ✅ 从水龙头获取测试 ETH

**问题：Gas 费用过高**
- ✅ 等待网络不拥堵时再试
- ✅ 调整 Gas 设置
- ✅ 使用其他网络（如 Polygon）

**问题：交易一直处理中**
- ✅ 检查区块链浏览器确认状态
- ✅ 可能需要等待几分钟
- ✅ 检查是否已在 MetaMask 中确认

### 其他问题

**问题：页面白屏**
- ✅ 检查浏览器控制台错误
- ✅ 清除浏览器缓存
- ✅ 重新启动开发服务器

**问题：商品未显示**
- ✅ 检查语音输入是否正确识别
- ✅ 尝试更改搜索关键词
- ✅ 查看浏览器控制台是否有错误

## 📝 开发相关

### 构建生产版本
```bash
pnpm build
```

构建产物在 `dist` 目录

### 预览生产版本
```bash
pnpm preview
```

### 代码检查
```bash
pnpm lint
```

### 代码格式化
```bash
pnpm format
```

## 🔑 环境变量说明

### VITE_ANTHROPIC_API_KEY（可选）
- **用途**：用于更智能的 AI 意图解析
- **获取**：https://console.anthropic.com/
- **不配置的影响**：系统会降级到基于规则的解析，功能仍然可用

### VITE_ETHEREUM_RPC_URL（可选）
- **用途**：以太坊主网 RPC 端点
- **默认值**：Alchemy 的公共端点
- **建议**：申请自己的 Alchemy 或 Infura API Key

### VITE_SEPOLIA_RPC_URL（可选）
- **用途**：Sepolia 测试网 RPC 端点
- **默认值**：Alchemy 的公共端点
- **建议**：申请自己的 Alchemy 或 Infura API Key

## 🎓 学习资源

### Web3 相关
- MetaMask 文档：https://docs.metamask.io/
- Ethers.js 文档：https://docs.ethers.org/
- OpenSea 开发者文档：https://docs.opensea.io/

### AI 相关
- Anthropic Claude 文档：https://docs.anthropic.com/
- Web Speech API：https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

### 前端相关
- React 文档：https://react.dev/
- Tailwind CSS：https://tailwindcss.com/
- Zustand：https://github.com/pmndrs/zustand

## 💬 获取帮助

如果遇到问题：
1. 查看浏览器控制台的错误信息
2. 查看 MetaMask 的交易历史
3. 检查本文档的故障排除部分
4. 提交 GitHub Issue

## 🎉 开始使用

现在您已经完成了所有设置，可以开始体验 Voice Web3 Pay 了！

```bash
# 确保在项目目录
cd /Volumes/ZHITAI_7100/web-dome/AILayer

# 启动项目
pnpm dev

# 打开浏览器访问 http://localhost:5173
```

祝您使用愉快！如有问题，请随时查看文档或寻求帮助。
