# 🚀 快速启动指南

## 第一步：安装依赖

在项目根目录下运行:

```bash
pnpm install
```

或者如果你使用 npm:

```bash
npm install
```

## 第二步：配置环境变量（可选）

如果你有 Anthropic API Key，可以配置以获得更好的 AI 解析效果:

```bash
cp .env.example .env
```

然后编辑 `.env` 文件，填入你的 API Key:

```
VITE_ANTHROPIC_API_KEY=your_api_key_here
```

**注意**: 如果不配置 API Key，系统会自动使用基于规则的解析，功能仍然可用。

## 第三步：启动开发服务器

```bash
pnpm dev
```

或:

```bash
npm run dev
```

服务器会自动在浏览器中打开 http://localhost:3000

## 第四步：准备 MetaMask 钱包

1. 确保你的浏览器安装了 [MetaMask](https://metamask.io/) 扩展
2. 创建或导入钱包
3. 切换到 Sepolia 测试网（或其他支持的网络）
4. 确保账户有一些测试 ETH（用于支付 Gas 费）

获取 Sepolia 测试 ETH: https://sepoliafaucet.com/

## 第五步：开始使用

1. 点击 "开始语音购物" 按钮
2. 允许浏览器访问麦克风权限
3. 说出你的需求，例如:
   - "我想买一张周杰伦演唱会门票，预算 0.1 个以太坊"
   - "帮我找一些数字艺术品"
   - "我要买游戏道具"

## 🔍 故障排除

### 语音识别不工作

- 确保使用 Chrome 浏览器
- 检查麦克风权限是否已授予
- 确保说话时保持安静环境

### MetaMask 连接失败

- 确保 MetaMask 已解锁
- 刷新页面重试
- 检查浏览器控制台的错误信息

### 商品未显示

- 检查语音输入是否被正确识别
- 尝试更改搜索关键词
- 查看浏览器控制台是否有错误

## 📝 技术支持

如有问题，请查看:
- [README.md](./README.md) - 完整文档
- GitHub Issues - 提交问题
- 浏览器开发者工具控制台 - 查看详细错误
